const {execFileSync}=require('child_process');
const root=process.argv[2];
for(const args of [['scripts/prepare-blog.mjs'],['scripts/prepare-catalog.mjs'],['scripts/prepare-redirects.mjs'],['scripts/prepare-hero-images.mjs'],['--test','scripts/test-canonical-origin.mjs'],['node_modules/next/dist/bin/next','build','--webpack']]) execFileSync(process.execPath,args,{cwd:root,stdio:'inherit'});
for(const script of ['scripts/check-seo.py','scripts/check-export-images.py']) execFileSync('C:/Users/chaha/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe',[script],{cwd:root,stdio:'inherit'});
