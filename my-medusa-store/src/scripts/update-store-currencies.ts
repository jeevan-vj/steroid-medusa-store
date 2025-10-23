import { ExecArgs } from "@medusajs/framework/types";
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils";
import { createWorkflow, transform, WorkflowResponse } from "@medusajs/workflows-sdk";
import { updateStoresStep } from "@medusajs/medusa/core-flows";

const updateStoreCurrencies = createWorkflow(
  "update-store-currencies",
  (input: {
    supported_currencies: { currency_code: string; is_default?: boolean }[];
    store_id: string;
  }) => {
    const normalizedInput = transform({ input }, (data) => {
      return {
        selector: { id: data.input.store_id },
        update: {
          supported_currencies: data.input.supported_currencies.map(
            (currency) => {
              return {
                currency_code: currency.currency_code,
                is_default: currency.is_default ?? false,
              };
            }
          ),
        },
      };
    });

    const stores = updateStoresStep(normalizedInput);

    return new WorkflowResponse(stores);
  }
);

export default async function updateStoreCurrenciesScript({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const storeModuleService = container.resolve(Modules.STORE);

  logger.info("Updating store currencies...");

  // Get the store
  const [store] = await storeModuleService.listStores();
  
  if (!store) {
    throw new Error("No store found");
  }

  logger.info(`Found store: ${store.id}`);

  // Update store currencies with NZD as default, EUR and USD as supported
  await updateStoreCurrencies(container).run({
    input: {
      store_id: store.id,
      supported_currencies: [
        {
          currency_code: "nzd",
          is_default: true,
        },
        {
          currency_code: "eur",
          is_default: false,
        },
        {
          currency_code: "usd",
          is_default: false,
        },
      ],
    },
  });

  logger.info("Store currencies updated successfully!");
  logger.info("Supported currencies: NZD (default), EUR, USD");
}
