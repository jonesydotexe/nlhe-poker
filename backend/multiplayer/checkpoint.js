'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {randomUUID}=require('node:crypto');
// single writer; checkpoint only, not a live table journal.
function create_checkpoint(file){
 function save(state){const tmp=file+'.'+randomUUID()+'.tmp';let fd;try{fd=fs.openSync(tmp,'wx',0o600);fs.writeFileSync(fd,JSON.stringify({version:1,state}));fs.fsyncSync(fd);fs.closeSync(fd);fd=undefined;fs.renameSync(tmp,file);}finally{if(fd!==undefined)fs.closeSync(fd);if(fs.existsSync(tmp))fs.unlinkSync(tmp);}}
 function load(){const data=JSON.parse(fs.readFileSync(file,'utf8'));if(data.version!==1||!data.state)throw Error('invalid checkpoint');return data.state;}
 return {save,load};
}
module.exports={create_checkpoint};
