import { Context, Schema } from "effect"
import { Permission, Role } from "./policy"

export const UserSchema = Schema.Struct({
  userId: Schema.String,
  role: Role,
})

export class User extends Context.Tag("User")<
  User,
  {
    readonly sessionId: string
    readonly userId: string
    readonly permissions: Set<Permission>
  }
>() {}
