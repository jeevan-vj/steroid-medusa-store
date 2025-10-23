import { Text } from "@medusajs/ui"

import Medusa from "../../../common/icons/medusa"
import NextJs from "../../../common/icons/nextjs"

const MedusaCTA = () => {
  return (
    <Text className="flex gap-x-2 txt-compact-small-plus items-center">
      Powered by{" "}
      <a href="https://www.jnok.com" target="_blank" rel="noreferrer" className="text-ui-fg-subtle hover:text-ui-fg-base">
        JNOK.com
      </a>
    </Text>
  )
}

export default MedusaCTA
