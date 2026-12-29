import "server-only";
import { mkdtemp, writeFile, rename } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { getVercelOidcToken } from "@vercel/oidc";

const audience="https://iam.googleapis.com/projects/342764951778/locations/global/workloadIdentityPools/secret-party-vercel/providers/vercel";
let setup;
async function initializeFederation(){
  const dir=await mkdtemp(join(tmpdir(),"secret-party-"));
  const tokenFile=join(dir,"subject-token"), configFile=join(dir,"adc.json");
  const config={
    type:"external_account",
    audience:"//iam.googleapis.com/projects/342764951778/locations/global/workloadIdentityPools/secret-party-vercel/providers/vercel",
    subject_token_type:"urn:ietf:params:oauth:token-type:jwt",
    token_url:"https://sts.googleapis.com/v1/token",
    service_account_impersonation_url:"https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/secret-party-server@secret-party-d63ef.iam.gserviceaccount.com:generateAccessToken",
    credential_source:{file:tokenFile,format:{type:"text"}}
  };
  await writeFile(configFile,JSON.stringify(config),{mode:0o600});
  process.env.GOOGLE_APPLICATION_CREDENTIALS=configFile;
  return tokenFile;
}
export async function prepareFederation(){
  if(process.env.VERCEL_ENV!=="production")return;
  const token=await getVercelOidcToken({audience});
  const tokenFile=await (setup ||= initializeFederation());
  const temp=tokenFile+"-"+randomUUID();
  await writeFile(temp,token,{mode:0o600});
  await rename(temp,tokenFile);
}
