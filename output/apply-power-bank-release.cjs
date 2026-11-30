const fs=require('fs'), path=require('path');
const target=process.argv[2];
const source='D:/Cpush/frontend-next';
const files=['src/app/category/[slug]/CategoryPageClient.tsx','src/components/features/CouponCard.tsx','src/components/features/PowerBankPicks.tsx','src/lib/power-bank-shopping.ts','src/data/power-bank-images.json','src/styles/power-bank-shopping.css','src/styles/category-refresh.css','scripts/prepare-power-bank-images.mjs'];
for(const file of files){fs.mkdirSync(path.dirname(path.join(target,file)),{recursive:true});fs.copyFileSync(path.join(source,file),path.join(target,file));}
let p=path.join(target,'src/app/layout.tsx'),s=fs.readFileSync(p,'utf8');s=s.replace("import '@/styles/category-refresh.css';","import '@/styles/category-refresh.css';\nimport '@/styles/power-bank-shopping.css';");fs.writeFileSync(p,s);
p=path.join(target,'src/app/category/[slug]/CategoryPageClient.tsx');s=fs.readFileSync(p,'utf8');s=s.replace("import type { Category, Coupon }", "import { rotateOffersByBrand } from '@/lib/brand-rotation';\nimport type { Category, Coupon }");s=s.replace('        return result;', "        return isPowerBank && sort === 'popular' ? rotateOffersByBrand(result) : result;");fs.writeFileSync(p,s);
console.log('Applied reviewed shopping changes; retained production metadata and brand rotation.');
