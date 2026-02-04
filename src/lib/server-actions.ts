import { Context, Effect, Layer } from "effect"

export class FormData extends Context.Tag("FormData")<
  FormData,
  globalThis.FormData
>() {}

export function formAction<A, E>(
  make: () => Promise<Effect.Effect<A, E, FormData>>,
) {
  return async function formAction(
    ...args:
      | [formData: globalThis.FormData]
      | [prev: unknown, formData: globalThis.FormData]
  ) {
    const effect = await make()
    const formData = args.length === 2 ? args[1] : args[0]
    return Effect.runPromise(
      effect.pipe(Effect.provide(Layer.succeed(FormData, formData))),
    )
  }
}

export async function serverAction<Args extends unknown[], A, E>(
  make: (...args: Args) => Promise<Effect.Effect<A, E, never>>,
) {
  return async function serverAction(...args: Args) {
    const effect = await make(...args)
    return Effect.runPromise(effect)
  }
}
