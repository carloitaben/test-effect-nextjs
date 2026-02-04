"use server"

import { Effect } from "effect"
import { formAction, FormData } from "./server-actions"

export const someFormAction = formAction(async () =>
  Effect.gen(function* () {
    const formData = yield* FormData
    // console.log(Object.fromEntries(formData.entries()))
    return Effect.succeed(123)
  }),
)
