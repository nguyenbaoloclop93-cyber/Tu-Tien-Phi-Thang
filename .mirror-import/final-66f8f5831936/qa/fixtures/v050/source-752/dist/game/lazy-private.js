// Private handles are replaced by ordinary canonical values before public exports.
// Key membership stays exact without one retained closure/property per row.
export function deferredObject(ids,load){
 const keys=new Set(ids);
 return new Proxy({}, {
  ownKeys:()=>ids,
  getOwnPropertyDescriptor:(_t,key)=>keys.has(key)?{value:undefined,writable:true,enumerable:true,configurable:true}:undefined,
  has:(_t,key)=>keys.has(key)||key in Object.prototype,
  get:(_t,key,receiver)=>keys.has(key)?load()[key]:Reflect.get(Object.prototype,key,receiver),
  set:(_t,key,value)=>Reflect.set(load(),key,value),
  deleteProperty:(_t,key)=>Reflect.deleteProperty(load(),key),
  defineProperty:(_t,key,value)=>Reflect.defineProperty(load(),key,value)
 });
}
export function deferredArray(length,load){
 const index=key=>typeof key==='string'&&/^(0|[1-9]\d*)$/.test(key)&&Number(key)<length;
 return new Proxy([],{
  ownKeys:()=>[...Array.from({length},(_,i)=>String(i)),'length'],
  getOwnPropertyDescriptor:(_t,key)=>key==='length'?{value:length,writable:true,enumerable:false,configurable:false}:index(key)?{value:undefined,writable:true,enumerable:true,configurable:true}:undefined,
  has:(_t,key)=>key==='length'||index(key)||key in Array.prototype,
  get:(_t,key,receiver)=>key==='length'?length:index(key)?load()[key]:Reflect.get(Array.prototype,key,receiver),
  set:(_t,key,value)=>Reflect.set(load(),key,value),
  deleteProperty:(_t,key)=>Reflect.deleteProperty(load(),key),
  defineProperty:(_t,key,value)=>Reflect.defineProperty(load(),key,value)
 });
}
