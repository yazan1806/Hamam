"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs"), os=require("node:os"), path=require("node:path");
const crypto=require("node:crypto");
const {Readable}=require("node:stream");
const {selectUpdate,download}=require("./updater");
const {privateKey,publicKey}=crypto.generateKeyPairSync("ec",{namedCurve:"prime256v1"});
const body=Buffer.from("release");
const file={size:body.length,sha256:crypto.createHash("sha256").update(body).digest("hex")};
function sign(version,app="com.hamam.wallpaper"){
 const bytes=Buffer.from(JSON.stringify({version,app,x64:file,arm64:file}));
 return {payload:bytes.toString("base64"),signature:crypto.sign("sha256",bytes,
  {key:privateKey,dsaEncoding:"ieee-p1363"}).toString("base64")};
}
const get=(env,arch="x64")=>selectUpdate(env,"2.9.9",arch,publicKey);
const env=sign("2.10.0");
assert.equal(get(sign("2.9.9")),null);
assert.equal(get(sign("1.8.7")),null);
assert.throws(()=>get(sign("2.10.1-alpha")));
assert.throws(()=>get(sign("3.0.0","other")));
assert.throws(()=>get(env,"ia32"));
assert.throws(()=>get({...env,payload:sign("4.0.0").payload}));
assert.throws(()=>selectUpdate(env,"2.0.1","x64"));
assert.match(get(env,"arm64").url,/v2\.10\.0\/Hamam-win-arm64.zip$/);
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),"hamam-update-test-"));
 try {
   const save=(value,n)=>download(Readable.from([value]),path.join(dir,n),get(env),new AbortController().signal);
   await save(body,"ok");
   await assert.rejects(save("Release","changed"));
   await assert.rejects(save("cut","short"));
   await assert.rejects(save("release+","long"));
   console.log("PASS update signature, stable version, architecture and download verification");
 } finally {fs.rmSync(dir,{recursive:true,force:true});}
})().catch(err=>{console.error(err);process.exitCode=1;});
