import vault from "node-vault";

let cachedSecrets: Record<string, any> | null = null;
let loadPromise: Promise<Record<string, any>> | null = null;
let vaultClient: any = null;

export const getVaultCache = () => cachedSecrets || {};
export const getVaultClient = () => {
    if (!vaultClient) throw new Error("Vault Client not initialized");
    return vaultClient;
};

export async function vaultSecretsLoader() {

    if (cachedSecrets && !loadPromise) return cachedSecrets;

    if (loadPromise) return loadPromise;
    if (vaultClient && cachedSecrets) {
        return cachedSecrets;
    }
    loadPromise = (async () => {
        const client = vault({
            apiVersion: "v1",
            endpoint: process.env.VAULT_ADDR
        });

        try {
            console.log("🔐 [Vault] Attempting AppRole login...");
            const login = await client.approleLogin({
                role_id: process.env.VAULT_ROLE_ID,
                secret_id: process.env.VAULT_SECRET_ID,
            });

            client.token = login.auth.client_token;
            vaultClient = client;

            const result = await client.read(process.env.API_PATH);
            const secrets = result.data.data || result.data;
            cachedSecrets = secrets;
            Object.assign(process.env, secrets);

            console.log("✅ [Vault] Secrets loaded. Token expires in 1h.");

            setTimeout(() => {
                console.log("🔄 [Vault] Token lifetime ending soon, refreshing...");
                loadPromise = null;
                vaultSecretsLoader();
            }, 50 * 60 * 1000);

            return cachedSecrets;
        } catch (e) {
            console.error("❌ [Vault] Critical failure:", e.message);
            if (!cachedSecrets) process.exit(1);

            setTimeout(() => vaultSecretsLoader(), 60000);
            return cachedSecrets;
        } finally {
            loadPromise = null;
        }
    })();

    return loadPromise;
}