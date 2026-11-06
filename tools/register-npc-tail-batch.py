"""Copy an unchanged generated atlas, measure alpha, and record only tail sprite metadata."""
import argparse,json,shutil,subprocess,sys
from pathlib import Path
from PIL import Image
parser=argparse.ArgumentParser();parser.add_argument('batch');parser.add_argument('source');args=parser.parse_args()
root=Path(__file__).resolve().parents[1];base=root/'art-source/npc-overhaul'
jobs=json.loads((base/'longform-tail-sprite-jobs.json').read_text(encoding='utf-8'));job=next(x for x in jobs if x['id']==args.batch)
source=Path(args.source);target=root/job['asset'];target.parent.mkdir(parents=True,exist_ok=True)
if target.exists() and target.read_bytes()!=source.read_bytes():raise RuntimeError('Refusing to overwrite a different existing atlas')
shutil.copy2(source,target)
with Image.open(target) as image:
 assert image.mode=='RGBA','Generated atlas must preserve RGBA'
 alphaMin,alphaMax=image.getchannel('A').getextrema();assert alphaMin==0 and alphaMax>=128,'Generated background must be truly transparent with visible actors'
framesPath=base/(job['id']+'-sprite-frames.json')
subprocess.run([sys.executable,str(root/'tools/measure-npc-batch.py'),job['asset'],'4',str(job['rows']),str(framesPath),'--merge-gap','1'],cwd=root,check=True)
frames=json.loads(framesPath.read_text(encoding='utf-8'))['frames'];assert len(frames)==4*job['rows']
receiptPath='art-source/npc-overhaul/'+job['id']+'-sprite-generation.json'
receipt={'tool':'built-in image_gen','source':str(source),'gameFile':job['asset'],'transparent_background':True,'promptFile':'art-source/npc-overhaul/'+job['id']+'-sprite-prompt.txt','characterIds':job['characterIds'],'presentationCorrections':job.get('presentationCorrections',[]),'editReference':job.get('editReference'),'inspection':'Original generated pixels unchanged. RGBA alpha0 background and separate actor frame counts measured; row-major identity retained.'}
(root/receiptPath).write_text(json.dumps(receipt,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
registration=base/'longform-tail-sprite-ready.json';rows=json.loads(registration.read_text(encoding='utf-8')) if registration.exists() else [];current={x['characterId']:x for x in rows}
for identifier,frame in zip(job['characterIds'],frames):current[identifier]={'characterId':identifier,'spriteAtlas':job['asset'],'spriteFrame':frame,'spriteStatus':'ready','spriteGeneration':receiptPath,**({'presentationCorrection':next(x for x in job['presentationCorrections'] if x['characterId']==identifier)} if any(x['characterId']==identifier for x in job.get('presentationCorrections',[])) else {})}
registration.write_text(json.dumps(list(current.values()),ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('REGISTERED',job['id'],len(job['characterIds']),'people; tail total',len(current))
