import { adminClient } from "./adminClient";
import { customerClient } from "./customerClient";

export { adminClient, customerClient };
export { getApiBaseUrl } from "./baseUrl";


// Default export apiClient delegates dynamically to domain-isolated clients
export const apiClient = new Proxy(adminClient, {
  get(target, prop, receiver) {
    if (typeof window !== "undefined") {
      const isAdminRoute = window.location.pathname.includes("/adminportal");
      const client = isAdminRoute ? adminClient : customerClient;
      const value = Reflect.get(client, prop, client);
      return typeof value === "function" ? value.bind(client) : value;
    }
    return Reflect.get(target, prop, receiver);
  },
});
