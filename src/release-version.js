// CI run numbers increase across releases in this repository.
// When both builds are identifiable, use them instead of stale semver labels.
export function releaseIsNewer(release,currentBuild){
 const current=String(currentBuild||'').match(/^\d+\.\d+\.\d+-(\d+)(?:-|$)/);
 const candidate=String(release?.release_url||'').match(/\/releases\/download\/v?\d+\.\d+\.\d+-build(\d+)\//i)||String(release?.release_url||'').match(/liquid-glass-preview-(\d+)\//i);
 if(current&&candidate)return Number(candidate[1])>Number(current[1]);
 const remote=String(release?.release_version||'').match(/^(\d+)\.(\d+)\.(\d+)$/);
 const local=String(currentBuild||'').match(/^(\d+)\.(\d+)\.(\d+)(?:-|$)/);
 if(!remote||!local)return false;
 for(let i=1;i<=3;i++){if(Number(remote[i])!==Number(local[i]))return Number(remote[i])>Number(local[i])}
 return false;
}

export function officialApkUrl(value){
 try {
  const u=new URL(value);
  const match=u.pathname.match(/^\/gauravdubey1411-ship-it\/rep-culture-fitness-fixed\/releases\/download\/v(\d+\.\d+\.\d+)-(?:build|liquid-glass-preview-)(\d+)\/REP-CULTURE-(\d+\.\d+\.\d+)-(\d+)\.apk$/);
  return u.origin==='https://github.com'&&!u.username&&!u.password&&!u.search&&!u.hash&&match&&match[1]===match[3]&&match[2]===match[4]?u.href:null;
 }catch{return null}
}
