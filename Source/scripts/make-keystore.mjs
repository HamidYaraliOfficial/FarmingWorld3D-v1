// Creates a NEW release keystore (JKS, RSA 4096, 35 years) with a random strong password.
// usage: node scripts/make-keystore.mjs [outDir=../Keystore]   — never commit the output; losing it means you can never update the app.
import {execFileSync} from 'child_process';import crypto from 'crypto';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');const out=path.resolve(process.argv[2]||path.join(root,'..','Keystore'));
fs.mkdirSync(out,{recursive:true});const jks=path.join(out,'farmingworld3d-release.jks');if(fs.existsSync(jks)){console.error('Keystore already exists:',jks);process.exit(1);}
const alias='fw3d_release',pw=crypto.randomBytes(24).toString('base64').replace(/[^A-Za-z0-9]/g,'').slice(0,28)+crypto.randomInt(10,99);
const dname='CN=Hamid Yarali, OU=FARMING WORLD 3D, O=Hamid Yarali';
execFileSync('keytool',['-genkeypair','-keystore',jks,'-storetype','JKS','-storepass',pw,'-keypass',pw,'-alias',alias,'-keyalg','RSA','-keysize','4096','-validity',String(35*365),'-dname',dname],{stdio:'pipe'});
const info=execFileSync('keytool',['-list','-v','-keystore',jks,'-storepass',pw,'-alias',alias]).toString();
const sha256=(info.match(/SHA256:\s*([0-9A-F:]+)/)||[])[1];
fs.writeFileSync(path.join(out,'keystore.properties'),`storeFile=farmingworld3d-release.jks\nstorePassword=${pw}\nkeyAlias=${alias}\nkeyPassword=${pw}\n`);
fs.writeFileSync(path.join(out,'KEYSTORE_INFO.txt'),`!!! CONFIDENTIAL — DO NOT PUBLISH, DO NOT COMMIT, DO NOT SHARE !!!\nFARMING WORLD 3D — release signing key (created ${new Date().toISOString()})\n\nFile      : farmingworld3d-release.jks (JKS, RSA 4096, valid 35 years)\nAlias     : ${alias}\nPassword  : ${pw}   (store password = key password)\nOwner     : ${dname}\nSHA-256   : ${sha256}\n\nWARNING: Every future update of the app MUST be signed with THIS key. If you lose the file or password you can never update the app on Cafe Bazaar/Myket again.\nBack it up in at least two private places. Honest note: this key was generated inside a cloud sandbox; if you want a key that has only ever existed on your own computer, delete this one BEFORE the first publication and run:  node scripts/make-keystore.mjs  on your PC, then rebuild.\n`);
console.log('Keystore created in',out,'\nSHA-256',sha256);
