import { Layer, ManagedRuntime } from "effect"
import { CookiesClient } from "../cookies/client"

export const ClientLive = Layer.mergeAll(CookiesClient)

export const ClientRuntime = ManagedRuntime.make(ClientLive)
