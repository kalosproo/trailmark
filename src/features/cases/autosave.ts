// Coalesce edits while a save is in flight; never send overlapping revisions.
export class SaveQueue<T> {
 private pending:T|undefined;
 private running:Promise<boolean>|undefined;
 constructor(private save:(value:T)=>Promise<boolean>){}
 enqueue(value:T){this.pending=value;}
 flush():Promise<boolean>{
  if(this.running)return this.running;
  this.running=this.drain().finally(()=>{this.running=undefined;});
  return this.running;
 }
 private async drain(){
  while(this.pending!==undefined){
   const value=this.pending;this.pending=undefined;
   let success=false;
   try{success=await this.save(value);}catch{success=false;}
   if(!success){if(this.pending===undefined)this.pending=value;return false;}
  }
  return true;
 }
}
