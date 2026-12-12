interface Window { app:any; Settings:any; UI:any; Analytics:any; Engine:any }
declare var UI:any, Analytics:any, Engine:any, Settings:any, app:any;
declare const host:{load():Promise<any>;save(data:unknown):Promise<void>;restore():Promise<any>;exportFile(name:string,data:string):Promise<boolean>;fullscreen():Promise<void>};
