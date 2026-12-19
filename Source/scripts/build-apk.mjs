// Offline APK build WITHOUT Gradle / Google Maven. Needs: node 18+, JDK 11+, and the Debian/Ubuntu packages
//   aapt apksigner zipalign dalvik-exchange android-sdk-platform-23   (sudo apt install openjdk-21-jdk-headless aapt apksigner zipalign dalvik-exchange android-sdk-platform-23)
// usage: node scripts/build-apk.mjs [--keystore path/to/keystore.properties] [--out dir]
import {execFileSync,execSync} from 'child_process';import fs from 'fs';import path from 'path';import crypto from 'crypto';import {fileURLToPath} from 'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');const arg=(k,d)=>{const i=process.argv.indexOf(k);return i>0?process.argv[i+1]:d;};
const pkg=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));const [maj,min,pat]=pkg.version.split('.').map(Number);const versionCode=maj*10000+min*100+pat;
const ksFile=path.resolve(arg('--keystore',process.env.FW_KEYSTORE_PROPS||path.join(root,'..','Keystore','keystore.properties')));const outDir=path.resolve(arg('--out',path.join(root,'build','release')));
const run=(c,a,o={})=>execFileSync(c,a,{stdio:['ignore','pipe','pipe'],...o}).toString();
for(const t of ['aapt','apksigner','zipalign','dalvik-exchange','javac','keytool','zip']){try{execSync(`command -v ${t}`,{stdio:'ignore'});}catch(e){console.error('Missing tool:',t,'\nInstall: sudo apt install openjdk-21-jdk-headless aapt apksigner zipalign dalvik-exchange android-sdk-platform-23 zip');process.exit(1);}}
const ANDROID_JAR=process.env.ANDROID_JAR||['/usr/lib/android-sdk/platforms/android-23/android.jar'].find(fs.existsSync);if(!ANDROID_JAR){console.error('android.jar not found (install android-sdk-platform-23 or set ANDROID_JAR)');process.exit(1);}
if(!fs.existsSync(ksFile)){console.error('REFUSING to build: release keystore properties not found:',ksFile,'\n(no fallback to a debug key — Cafe Bazaar rejects debug-signed APKs). Create one: node scripts/make-keystore.mjs');process.exit(1);}
const props=Object.fromEntries(fs.readFileSync(ksFile,'utf8').split('\n').filter(l=>l.includes('=')).map(l=>[l.slice(0,l.indexOf('=')).trim(),l.slice(l.indexOf('=')+1).trim()]));
props.storeFile=path.resolve(path.dirname(ksFile),props.storeFile);
const owner=run('keytool',['-list','-v','-keystore',props.storeFile,'-storepass',props.storePassword,'-alias',props.keyAlias]);
if(/Android Debug/i.test(owner)){console.error('REFUSING: keystore is the Android Debug key.');process.exit(1);}
console.log('1/7 web bundle');execSync('node scripts/build-web.mjs',{cwd:root,stdio:'inherit'});
const B=path.join(root,'build','apk');fs.rmSync(B,{recursive:true,force:true});fs.mkdirSync(path.join(B,'assets'),{recursive:true});fs.mkdirSync(path.join(B,'gen'));fs.mkdirSync(path.join(B,'obj'));
fs.cpSync(path.join(root,'build','www'),path.join(B,'assets','www'),{recursive:true});
const app=path.join(root,'android','app','src','main');let mf=fs.readFileSync(path.join(app,'AndroidManifest.xml'),'utf8').replace(/android:versionCode="\d+"/,`android:versionCode="${versionCode}"`).replace(/android:versionName="[^"]+"/,`android:versionName="${pkg.version}"`);
fs.writeFileSync(path.join(B,'AndroidManifest.xml'),mf);
console.log('2/7 aapt (resources + assets)');const base=path.join(B,'base.apk');
run('aapt',['package','-f','-m','-J',path.join(B,'gen'),'-M',path.join(B,'AndroidManifest.xml'),'-I',ANDROID_JAR,'-S',path.join(app,'res'),'-A',path.join(B,'assets'),'-F',base,'--min-sdk-version','24','--target-sdk-version','34','--version-code',String(versionCode),'--version-name',pkg.version,'--auto-add-overlay']);
console.log('3/7 javac');const srcs=[];(function w(d){for(const f of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,f.name);f.isDirectory()?w(p):p.endsWith('.java')&&srcs.push(p);}})(path.join(app,'java'));(function w(d){for(const f of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,f.name);f.isDirectory()?w(p):p.endsWith('.java')&&srcs.push(p);}})(path.join(B,'gen'));
run('javac',['-source','8','-target','8','-bootclasspath',ANDROID_JAR,'-d',path.join(B,'obj'),'-Xlint:-options',...srcs]);
console.log('4/7 dex');run('dalvik-exchange',['--dex',`--output=${path.join(B,'classes.dex')}`,path.join(B,'obj')]);run('zip',['-q','-j',base,path.join(B,'classes.dex')]);
console.log('5/7 zipalign');const aligned=path.join(B,'aligned.apk');run('zipalign',['-f','-p','4',base,aligned]);
console.log('6/7 sign (v1+v2+v3) with release key');fs.mkdirSync(outDir,{recursive:true});const name=`FarmingWorld3D-${pkg.version}-release.apk`,apk=path.join(outDir,name);
run('apksigner',['sign','--ks',props.storeFile,'--ks-pass','pass:'+props.storePassword,'--key-pass','pass:'+props.keyPassword,'--ks-key-alias',props.keyAlias,'--min-sdk-version','21','--v1-signing-enabled','true','--v2-signing-enabled','true','--v3-signing-enabled','true','--v4-signing-enabled','false','--out',apk,aligned]);
console.log('7/7 verify');const ver=run('apksigner',['verify','--min-sdk-version','21','--verbose','--print-certs',apk]);const badge=run('aapt',['dump','badging',apk]);const perms=run('aapt',['dump','permissions',apk]);
const fail=[];if(!/Verified using v1 scheme \(JAR signing\): true/.test(ver))fail.push('v1 missing');if(!/v2 scheme[^\n]*: true/.test(ver))fail.push('v2 missing');if(!/v3 scheme[^\n]*: true/.test(ver))fail.push('v3 missing');
if(/Android Debug/i.test(ver))fail.push('signed with Android Debug certificate');if(/uses-permission/.test(perms))fail.push('APK requests permissions');if(/application-debuggable/.test(badge))fail.push('debuggable=true');
if(!new RegExp(`versionCode='${versionCode}'`).test(badge))fail.push('versionCode mismatch');if(!/Hamid Yarali/.test(ver))fail.push('signer owner mismatch');
if(fail.length){console.error('BUILD FAILED verification:',fail.join('; '));process.exit(1);}
const sha=crypto.createHash('sha256').update(fs.readFileSync(apk)).digest('hex');fs.writeFileSync(apk+'.sha256',`${sha}  ${name}\n`);
const cert=(ver.match(/certificate DN:[^\n]*/)||[''])[0],csha=(ver.match(/certificate SHA-256 digest:[^\n]*/)||[''])[0];
fs.writeFileSync(path.join(outDir,'CERTIFICATE.txt'),`${name}\nSize: ${fs.statSync(apk).size} bytes\nSHA-256 (file): ${sha}\n\n${ver}\n--- manifest summary ---\n${badge.split('\n').filter(l=>/^(package|sdkVersion|targetSdkVersion|application-label|uses-|launchable|supports-|native-code|densities)/.test(l)).join('\n')}\n--- permissions ---\n${perms||'(none)'}\n`);
console.log('OK',apk,(fs.statSync(apk).size/1048576).toFixed(2)+' MB',cert,csha);
