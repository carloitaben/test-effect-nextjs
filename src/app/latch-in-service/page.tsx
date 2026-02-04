import { Console, Effect } from "effect"

export class Foo extends Effect.Service<Foo>()("Foo", {
  effect: Effect.gen(function* () {
    const latch = yield* Effect.makeLatch()

    return {
      readContents: Effect.fn(function* () {
        yield* Console.log("reading contents")
        yield* Effect.sleep("1 second")
        // Open the latch, releasing the fiber
        yield* latch.open
        yield* Console.log("opened latch")
      }),
      writeContents: Effect.gen(function* () {
        yield* Console.log("writeContents: awaiting latch")
        yield* latch.await
        yield* Console.log("writeContents ok!")
      }),
    }
  }),
}) {}

const program = Effect.gen(function* () {
  const foo = yield* Foo
  yield* Console.log("calling writeContents")
  const fiber = yield* Effect.fork(foo.writeContents)
  yield* Console.log("called writeContents")
  yield* Console.log("calling readContents")
  yield* foo.readContents()
  yield* Console.log("called readContents")
})

export default async function Page() {
  const result = await Effect.runPromiseExit(
    program.pipe(Effect.provide(Foo.Default)),
  )

  return (
    <div>
      <pre>{JSON.stringify(result.toJSON(), null, 2)}</pre>
    </div>
  )
}
