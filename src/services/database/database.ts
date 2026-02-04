import "server-only"
import { Config, Context, Data, Effect, Layer } from "effect"
import { Client, createClient, ResultSet } from "@libsql/client"
import { drizzle, LibSQLDatabase } from "drizzle-orm/libsql"
import * as schema from "./schema"
import { SQLiteTransaction } from "drizzle-orm/sqlite-core"
import { ExtractTablesWithRelations } from "drizzle-orm"

export class DatabaseClientError extends Data.TaggedError(
  "DatabaseClientError",
)<ErrorOptions> {}

export class Database extends Context.Tag("Database")<Database, Client>() {
  static readonly Test = Layer.scoped(
    Database,
    Effect.acquireRelease(
      Effect.try({
        try: () =>
          createClient({
            url: "file:sqlite.db",
            fetch: globalThis.fetch,
          }),
        catch: (cause) => new DatabaseClientError({ cause }),
      }),
      (client) => Effect.sync(() => client.close()),
    ),
  )

  static readonly Live = Layer.scoped(
    Database,
    Effect.acquireRelease(
      Effect.try({
        try: () =>
          createClient({
            url: "file:sqlite.db", // <- SST resource
            fetch: globalThis.fetch,
          }),
        catch: (cause) => new DatabaseClientError({ cause }),
      }),
      (client) => Effect.sync(() => client.close()),
    ),
  )

  static readonly Default = Layer.unwrapEffect(
    Config.string("NODE_ENV").pipe(
      Effect.andThen((value) =>
        value === "development" ? this.Test : this.Live,
      ),
    ),
  )
}

export class DrizzleQueryError extends Data.TaggedError(
  "DrizzleQueryError",
)<ErrorOptions> {}

type DrizzleClient = LibSQLDatabase<typeof schema> & {
  $client: Client
}

type DrizzleTransacion = SQLiteTransaction<
  "async",
  ResultSet,
  typeof schema,
  ExtractTablesWithRelations<typeof schema>
>

export class Drizzle extends Effect.Service<Drizzle>()("Drizzle", {
  effect: Effect.gen(function* () {
    const database = yield* Database
    const orm = drizzle(database, { schema })

    return {
      run: Effect.fn("drizzle.run")(function* <A>(
        callback: (client: DrizzleClient) => Promise<A>,
      ) {
        return yield* Effect.tryPromise({
          try: () => callback(orm),
          catch: (cause) => new DrizzleQueryError({ cause }),
        }).pipe(Effect.withLogSpan("query"))
      }),
      transaction: Effect.fn("drizzle.transaction")(function* <A>(
        callback: (tx: DrizzleTransacion) => Promise<A>,
      ) {
        return yield* Effect.tryPromise({
          try: () => orm.transaction(async (tx) => callback(tx)),
          catch: (cause) => new DrizzleQueryError({ cause }),
        }).pipe(Effect.withLogSpan("transaction"))
      }),
    }
  }),
}) {}
