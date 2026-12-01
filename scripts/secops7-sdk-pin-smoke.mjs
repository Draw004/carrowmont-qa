// F07: Read-only offline contract simulation. No real Supabase requests, tokens, or user data.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const fileDir=path.dirname(fileURLToPath(import.meta.url));
const accountPath=path.resolve(fileDir,'../../draw004.github.io/assets/account/carrowmont-account.js');
const code=fs.readFileSync(accountPath,'utf8');
const expected='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0';

function buildContext(enabled){
  const scripts=[];const events={};const calls={};
  const fakeClient={
    auth:{
      async getUser(){return {data:{user:{id:'test-user-A'}},error:null};},
      async signInWithOtp(args){calls.magic=args;return {error:null};},
      async signInWithOAuth(args){calls.google=args;return {data:{url:'https://example.test/oauth'},error:null};},
      async signOut(){calls.signedOut=true;return {error:null};},
      onAuthStateChange(){}
    }
  };
  const browser={
    location:{origin:'https://carrowmont.com'},
    CarrowmontSupabaseConfig:{enabled,url:'https://placeholder.supabase.co',publishableKey:'sb_publishable_test_only'},
    document:{
      querySelector(){return null;},
      createElement(tag){assert.equal(tag,'script');const script={dataset:{},addEventListener(name,handler){events[name]=handler;}};scripts.push(script);return script;},
      head:{appendChild(script){
        assert.equal(script.src,expected,'Should load the exact reviewed version');
        browser.supabase={createClient(url,key,opts){calls.create={url,key,opts};return fakeClient;}};
        queueMicrotask(()=>events.load());
      }}
    }
  };
  const context=vm.createContext(browser);
  vm.runInContext(code,context,{filename:'carrowmont-account.js'});
  return {browser,context,api:context.CarrowmontAccount,scripts,calls};
}

const guest=buildContext(false);
assert.equal(guest.api.SDK_SRC,expected);
assert.equal(await guest.api.getClient(),null);
assert.equal(guest.scripts.length,0,'Signed-out or disabled guest must not inject Supabase CDN');

const active=buildContext(true);
assert.equal(active.api.SDK_SRC,expected);
assert.equal(active.api.isConfigured(),true);
const first=await active.api.getClient();
assert.ok(first,'Authenticated client should be constructed using browser UMD global');
assert.equal(active.scripts.length,1,'SDK should be injected once');
assert.equal(active.calls.create.url,'https://placeholder.supabase.co');
assert.equal(active.calls.create.key,'sb_publishable_test_only');
assert.equal(active.calls.create.opts.auth.persistSession,true);
assert.equal(active.calls.create.opts.auth.autoRefreshToken,true);
assert.equal(active.calls.create.opts.auth.detectSessionInUrl,true);
assert.equal(await active.api.getClient(),first,'Client should be cached');
assert.equal(active.scripts.length,1,'Reload should not inject another script');
assert.equal((await active.api.getUser()).id,'test-user-A');
assert.equal(await active.api.sendMagicLink('TEST@EXAMPLE.COM'),true);
assert.equal(active.calls.magic.email,'test@example.com');
assert.equal(active.calls.magic.options.shouldCreateUser,true);
assert.equal(active.calls.magic.options.emailRedirectTo,'https://carrowmont.com/my-carrowmont.html');
await active.api.signInWithGoogle();
assert.equal(active.calls.google.provider,'google');
assert.equal(active.calls.google.options.redirectTo,'https://carrowmont.com/my-carrowmont.html');
await active.api.signOut();
assert.equal(active.calls.signedOut,true);
console.log('F07 offline browser-global, lazy-load, OAuth, OTP and guest simulation: PASS (no live Supabase network calls).');
