import fs from 'node:fs';
import path from 'node:path';
export function runFreSavedProfileContract(root){
 const checks=[];const add=(name,ok,detail='')=>checks.push({name,ok:Boolean(ok),detail});const main=path.join(root,'draw004.github.io');
 const configFile=path.join(main,'assets/account/supabase-config.js'),clientFile=path.join(main,'assets/account/carrowmont-account.js'),uiFile=path.join(main,'assets/account/my-carrowmont-account.js'),pageFile=path.join(main,'my-carrowmont.html'),sqlFile=path.join(main,'docs/CARROWMONT_FRE_BATCH7_SUPABASE_SCHEMA.sql'),setupFile=path.join(main,'docs/CARROWMONT_FRE_BATCH7_SUPABASE_SETUP.md'),registryFile=path.join(main,'docs/CARROWMONT_FRE_ENGINE_REGISTRY_V14.json');
 add('account continuity files exist',[configFile,clientFile,uiFile,pageFile,sqlFile,setupFile,registryFile].every(fs.existsSync));if(![configFile,clientFile,uiFile,pageFile,sqlFile].every(fs.existsSync))return checks;
 const config=fs.readFileSync(configFile,'utf8'),client=fs.readFileSync(clientFile,'utf8'),ui=fs.readFileSync(uiFile,'utf8'),page=fs.readFileSync(pageFile,'utf8'),sql=fs.readFileSync(sqlFile,'utf8'),setup=fs.readFileSync(setupFile,'utf8');
 add('live account uses only public Supabase browser configuration',config.includes('enabled: true')&&config.includes("url: 'https://oltscckjsbbpfctegosn.supabase.co'")&&config.includes("publishableKey: 'sb_publishable_")&&ui.includes('if(!root||!Account.isConfigured()) return;'));
 add('signed-out My Carrowmont stays Supabase-network-lazy',client.includes('if(!isConfigured()) return null;')&&ui.includes('hasPersistedAuthSession')&&ui.includes('hasAuthReturnInUrl')&&!page.includes('cdn.jsdelivr.net/npm/@supabase/supabase-js'));
 add('F07 loads a fixed, reviewed Supabase v2 UMD release rather than a moving major-version alias',
  client.includes("const SDK_SRC='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0';") &&
  !/cdn\.jsdelivr\.net\/npm\/@supabase\/supabase-js@(?:2|2\.\d+)(?=['"`\s;])/i.test(client));
 add('F07 keeps lazy browser SDK loading and the unchanged Supabase client/session contract',
  client.includes("script.src=SDK_SRC;") && client.includes("script.async=true;") &&
  client.includes("script.dataset.cmSupabaseSdk='1';") &&
  client.includes('root.supabase?.createClient') &&
  client.includes('sdk.createClient(c.url,c.publishableKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}})'));

 add('passwordless account access supports email magic link plus Google OAuth without adding password auth',client.includes('signInWithOtp')&&client.includes('emailRedirectTo')&&client.includes('signInWithOAuth')&&client.includes("provider:'google'")&&!client.includes('signInWithPassword')&&!client.includes('password:'));
 add('authenticated identity is validated with getUser before account data access',client.includes('client.auth.getUser()')&&client.includes("throw new Error('Sign in before saving My Carrowmont.')"));
 add('explicit staged plan is the only pre-sign-in planning handoff',client.includes('stageGuestProfile')&&client.includes('explicit:true')&&ui.includes('applyStagedChoice')&&ui.includes('stagedEntry.explicit!==true')&&ui.includes('Account.readStagedGuestProfile')&&ui.includes('Account.saveCloudProfile(merged)'));
 add('authentication request is email-only and does not include a planning-profile argument',client.includes('signInWithOtp({email:address,options:{emailRedirectTo:target,shouldCreateUser:true}})')&&!client.includes('signInWithOtp({email:address,profile'));
 add('staged planning data is applied only after authenticated refresh resolves a current user',ui.indexOf('currentUser=await Account.getUser()')<ui.indexOf('applyStagedChoice(profile)')&&ui.includes('if(!currentUser){showSignedOut();return;}'));
 add('explicit staged-plan merge is scoped to selected facts rather than automatic browser-state upload',ui.includes('mergeProfiles(base,incoming)')&&ui.includes('facts:{...(a.facts||{}),...(b.facts||{})}')&&!ui.includes('saveCloudProfile(browserStore.load())')&&!ui.includes('Account.stageGuestProfile(legacy)'));
 add('legacy non-explicit staged data is discarded rather than silently merged into an account',ui.includes('stagedEntry.explicit!==true')&&ui.includes('Account.clearStagedGuestProfile();return {profile:baseProfile,changed:false};'));
 add('signed-in edits autosave to the account-backed profile',ui.includes("carrowmont:mycm-profile-change")&&ui.includes('Account.saveCloudProfile(profile)'));
 add('account edits are debounced before persistence instead of writing on every keystroke',ui.includes('clearTimeout(saveTimer)')&&ui.includes('window.setTimeout(async()=>')&&ui.includes('},250)'));
 add('signed-in profile is loaded into a session-only browser working copy',ui.includes("browserStore?.save(profile,'session')")&&!page.includes('Remember on this device'));
 add('sign-out clears browser working copy and hides account dashboard',ui.includes('browserStore?.clear()')&&ui.includes("location.replace('/my-carrowmont.html')")&&page.includes('id="mycmDashboardShell" hidden'));
 add('signed-in user can export delete saved profile and sign out',page.includes('Export account data')&&page.includes('Delete saved profile')&&page.includes('Sign out')&&client.includes('exportAccountData')&&client.includes('deleteCloudProfile')&&client.includes('signOut'));
 add('account page exposes simple one-time-link UX without a password field or pre-sign-in save checkbox',page.includes('Continue with email')&&page.includes('No password required')&&!page.includes('mycmCarryGuest')&&!page.includes('type="password"'));
 add('account trust copy states that only chosen plans become part of My Carrowmont',page.includes('Only the plans you choose to keep become part of My Carrowmont')&&page.includes('not sold or used for advertising'));
 add('saved scenario API boundary remains available without adding a public journey',client.includes('listScenarios')&&client.includes('saveScenario')&&client.includes('deleteScenario')&&config.includes("scenarioTable: 'carrowmont_saved_scenarios'"));
 add('RLS schema still protects profile and scenario rows',sql.includes('enable row level security')&&sql.includes('carrowmont_profiles')&&sql.includes('carrowmont_saved_scenarios')&&(sql.match(/auth\.uid\(\)/g)||[]).length>=8&&sql.includes('on delete cascade'));
 add('frontend and setup docs still forbid service-role secrets',!/(service_role\s*[:=]\s*['\"][A-Za-z0-9._-]+)/i.test(config+'\n'+client+'\n'+ui)&&setup.includes('Never copy a `service_role` key into the website'));
 const registry=JSON.parse(fs.readFileSync(registryFile,'utf8'));add('Engine Registry V14 records account-backed My Carrowmont',registry.schema_version===14&&registry.fre_batch8a?.dashboard_policy?.includes('authenticated account')&&registry.fre_batch8a?.public_tool_count===23&&registry.fre_batch8a?.search_public_page_count===138);
 add('setup checklist still preserves RLS and release gates',setup.includes('run `docs/CARROWMONT_FRE_BATCH7_SUPABASE_SCHEMA.sql`')&&setup.includes('allowed redirect URL')&&setup.includes('Publisher, Automated QA, Multi-Repo Guard'));
 return checks;
}
