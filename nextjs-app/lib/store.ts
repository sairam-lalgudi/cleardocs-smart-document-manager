import { promises as fs } from 'node:fs';
import path from 'node:path';
export type Status = 'Draft' | 'In Review' | 'Reviewed' | 'Approved';
export type Template = { id:string; name:string; department:string; description:string; status:Status; version:number; updatedAt:string };
type Store = { templates:Template[]; activity:{id:string;message:string;at:string}[] };
const file = path.join(process.cwd(),'data','store.json');
export async function readStore():Promise<Store>{ return JSON.parse(await fs.readFile(file,'utf8')) as Store; }
export async function writeStore(data:Store){ await fs.writeFile(file,JSON.stringify(data,null,2),'utf8'); }
export async function addActivity(store:Store,message:string){ store.activity.unshift({id:'ACT-'+Date.now(),message,at:new Date().toISOString()}); store.activity=store.activity.slice(0,30); }
