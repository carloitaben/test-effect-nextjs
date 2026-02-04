"use client"

import { someFormAction } from "@/lib/foo"

export default function Page() {
  return (
    <form
      action={async (formData) => {
        const result = await someFormAction(formData)
        console.log(result)
      }}
    >
      <button>dale</button>
    </form>
  )
}
