// gateway/src/vault.ts
import vault from "node-vault";

let client: any = null;

async function getVaultClient() {
    if (client) return client;

    const v = vault({
        apiVersion: "v1",
        endpoint: process.env.VAULT_ADDR,
    });

    const login = await v.approleLogin({
        role_id: process.env.VAULT_ROLE_ID,
        secret_id: process.env.VAULT_SECRET_ID,
    });

    v.token = login.auth.client_token;
    client = v;
    return client;
}

export async function getGrpcCertificates(commonName: string) {
    const v = await getVaultClient();
    const result = await v.write("pki/issue/service-role", {
        common_name: commonName,
        ttl: "720h",
    });
    return {
        ca: result.data.issuing_ca,
        cert: result.data.certificate,
        key: result.data.private_key,
    };
}
