from playwright.sync_api import sync_playwright
from pathlib import Path
import json, collections, time
ROOT=Path(__file__).resolve().parent/'artifacts'
ROOT.mkdir(exist_ok=True)
URL='http://127.0.0.1:8765/story-island.html'
def state(p):
 return p.evaluate('''()=>({title:story.title,chapter,w:d.w,h:d.h,walls:[...d.walls],player,items:d.items,collected:[...collected],fog,lantern,carAngle,edit,trail,ink:d.ink,stories:stories.map(s=>s.title)})''')
def route(s,target,source=None,avoid=()):
 w,h=s['w'],s['h']; walls=set(s['walls']); source=s['player'] if source is None else source
 q=collections.deque([source]); prev={source:None}
 while q:
  i=q.popleft()
  if i==target:break
  for j in (i-1,i+1,i-w,i+w):
   if 0<=j<w*h and abs(i%w-j%w)<=1 and min(i,j)*1024+max(i,j) not in walls and j not in prev and j not in avoid:
    prev[j]=i;q.append(j)
 assert target in prev, ('unreachable',source,target)
 path=[]; t=target
 while t is not None:path.append(t);t=prev[t]
 return path[::-1]
def key_step(p,n):
 s=state(p);diff=n-s['player'];k={1:'ArrowRight',-1:'ArrowLeft',s['w']:'ArrowDown',-s['w']:'ArrowUp'}[diff]
 p.keyboard.press(k); assert state(p)['player']==n,(s['player'],n,state(p)['player'])
def touch_step(p,n):
 s=state(p);box=p.locator('canvas').bounding_box();assert box
 p.touchscreen.tap(box['x']+(n%s['w']+.5)*box['width']/s['w'],box['y']+(n//s['w']+.5)*box['height']/s['h'])
 assert state(p)['player']==n,(s['player'],n,state(p)['player'])
def follow(p,path,step):
 for n in path[1:]:step(p,n)
def choose(p,zone,book):
 p.get_by_role('button',name=zone,exact=False).click()
 p.get_by_role('button',name=book,exact=False).click(timeout=8000)
 assert state(p)['title']==book

def fog_pixels(p):
 return p.evaluate('''()=>{const a=[],s=ctx.getImageData(0,0,c.width,c.height).data;for(let i=0;i<d.w*d.h;i++){const x=Math.floor((i%d.w+.5)*c.width/d.w),y=Math.floor((Math.floor(i/d.w)+.5)*c.height/d.h),k=(y*c.width+x)*4;if(s[k]===23&&s[k+1]===38&&s[k+2]===45)a.push(i)}return a}''')
def check_window(p,radius):
 s=state(p); x=s['player']%s['w']; y=s['player']//s['w']; expected=[i for i in range(s['w']*s['h']) if max(abs(i%s['w']-x),abs(i//s['w']-y))>radius]
 assert fog_pixels(p)==expected, (len(fog_pixels(p)),len(expected),s)
 # Every pixel outside the clipped 5×5 area must be opaque, including rectangle junctions.
 assert p.evaluate('''()=>{const r=lantern?2:0,x=player%d.w,y=Math.floor(player/d.w),L=Math.round(Math.max(0,x-r)*c.width/d.w),R=Math.round(Math.min(d.w,x+r+1)*c.width/d.w),T=Math.round(Math.max(0,y-r)*c.height/d.h),B=Math.round(Math.min(d.h,y+r+1)*c.height/d.h),pixels=ctx.getImageData(0,0,c.width,c.height).data;for(let yy=0;yy<c.height;yy++)for(let xx=0;xx<c.width;xx++)if(xx<L||xx>=R||yy<T||yy>=B){const k=4*(yy*c.width+xx);if(pixels[k]!==23||pixels[k+1]!==38||pixels[k+2]!==45||pixels[k+3]!==255)return false}return true}''')
 return s['w']*s['h']-len(expected)
def setup(b,mobile=False):
 context=b.new_context(viewport={'width':1024,'height':768} if not mobile else {'width':1133,'height':744},device_scale_factor=1,has_touch=mobile,is_mobile=mobile,reduced_motion='no-preference')
 # External artwork is part of the existing page; deterministic local behavior is tested offline.
 context.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://127.0.0.1:8765/') else r.abort())
 context.add_init_script("localStorage.setItem('unrelated.project','preserve');localStorage.setItem('storyworld.voices.v1','{}')")
 p=context.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.goto(URL,wait_until='domcontentloaded');return context,p,errors
for image in ROOT.glob('*.png'):image.unlink()
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True,args=['--no-sandbox'])
 context,p,errors=setup(b)
 assert len(state(p)['stories'])==17
 choose(p,'动物小径','小兔的野餐会')
 assert not state(p)['fog']
 # Existing ordinary story through keyboard, including all treasures and next chapter.
 s=state(p);path=route(s,s['w']*s['h']-1);follow(p,path,key_step)
 p.locator('#result').wait_for(state='visible');assert state(p)['collected']==s['items'] or set(state(p)['collected'])==set(s['items'])
 p.locator('#next').click();assert state(p)['chapter']==1
 p.locator('#fog').click();assert state(p)['fog'] and not state(p)['lantern'];assert check_window(p,0)==1
 # keyboard acquisition keeps player at start; next keys move and reveal exactly 5x5.
 p.keyboard.press('ArrowRight');assert state(p)['lantern'] and state(p)['player']==0;assert check_window(p,2)==9
 p.locator('#levels button').nth(1).click();p.locator('#lampPick').click();s=state(p);target=2*s['w']+3
 follow(p,route(s,target),key_step);assert check_window(p,2)==25
 p.screenshot(path=str(ROOT/'fog-test.png'))
 # A blocked edge must not allow navigation or leak the terrain behind the fog.
 s=state(p);i=s['player']; blocked=next((n for n in (i-1,i+1,i-s['w'],i+s['w']) if 0<=n<s['w']*s['h'] and abs(i%s['w']-n%s['w'])<=1 and min(i,n)*1024+max(i,n) in s['walls']),None)
 if blocked is not None:
  diff=blocked-i;p.keyboard.press({1:'ArrowRight',-1:'ArrowLeft',s['w']:'ArrowDown',-s['w']:'ArrowUp'}[diff]);assert state(p)['player']==i
 # Persist, reload, compare active maze and lantern state.
 before=state(p);p.wait_for_timeout(250);p.reload(wait_until='domcontentloaded');after=state(p)
 for k in ('title','chapter','w','walls','player','fog','lantern','collected'):assert before[k]==after[k],k
 assert p.evaluate("localStorage.getItem('unrelated.project')")=='preserve'
 assert p.evaluate("localStorage.getItem('storyworld.voices.v1')")=='{}'
 # Turn off fog, enter the race region via existing map, ensure original story catalog stays available.
 p.locator('#fog').click();p.locator('#shelf').click();choose(p,'闪电赛道','红色闪电赛车')
 assert state(p)['items'] and len(state(p)['items'])==3;assert p.locator('.race-car').count()==1
 s=state(p);path=route(s,s['w']*s['h']-1)
 for n in path[1:]:
  prev=state(p);key_step(p,n);new=state(p);expected={1:0,-1:180,s['w']:90,-s['w']:270}[n-prev['player']];assert new['carAngle']%360==expected
  if len(new['collected'])==1 and not (ROOT/'race-test.png').exists():p.wait_for_timeout(150);p.screenshot(path=str(ROOT/'race-test.png'))
 p.locator('#result').wait_for(state='visible');assert len(state(p)['collected'])==3;assert p.locator('#celebration i').count()==32
 p.wait_for_timeout(450);p.screenshot(path=str(ROOT/'finish-test.png'))
 p.locator('#again').click();p.locator('#albumOpen').click();assert p.locator('#albumEntries').get_by_text('红色闪电赛车',exact=False).count()==1;assert p.locator('#albumEntries').get_by_text('小兔的野餐会',exact=False).count()==1
 p.locator('#albumClose').click();p.reload(wait_until='domcontentloaded');p.locator('#albumOpen').click();assert p.locator('#albumEntries article').count()==2
 # On a custom open track it is possible to bypass supplies; finish must refuse entry.
 p.locator('#albumClose').click();p.locator('#mode').click();p.locator('#blank').click();p.locator('#mode').click()
 s=state(p);end=s['w']*s['h']-1;path=route(s,end,avoid=s['items']);follow(p,path[:-1],key_step)
 before=state(p);diff=end-before['player'];p.keyboard.press({1:'ArrowRight',-1:'ArrowLeft',s['w']:'ArrowDown',-s['w']:'ArrowUp'}[diff]);assert state(p)['player']==before['player'];assert not p.locator('#result').is_visible();assert not state(p)['collected']
 print('PASS race finish is locked until all three supplies are collected',flush=True)
 assert not errors,errors
 print('PASS desktop: original story, keyboard, lamp, exact 5×5 mask, collision, save, original race steering, 3 items, celebration, album persistence',flush=True)
 context.close()
 context,p,errors=setup(b,True)
 choose(p,'闪电赛道','红色闪电赛车');p.locator('#fog').tap();assert check_window(p,0)==1
 # Real touch tap on the lamp occupying the starting cell.
 box=p.locator('canvas').bounding_box();s=state(p);p.touchscreen.tap(box['x']+.5*box['width']/s['w'],box['y']+.5*box['height']/s['h']);assert state(p)['lantern'];assert check_window(p,2)==9
 path=route(state(p),s['w']*s['h']-1)
 # Real Chromium touch drag across the first edge (then ordinary taps).
 box=p.locator('canvas').bounding_box();client=context.new_cdp_session(p)
 def pt(i):return {'x':box['x']+(i%s['w']+.5)*box['width']/s['w'],'y':box['y']+(i//s['w']+.5)*box['height']/s['h']}
 client.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[pt(path[0])]})
 client.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[pt(path[1])]})
 client.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});assert state(p)['player']==path[1]
 follow(p,path[1:],touch_step);p.locator('#result').wait_for(state='visible');assert len(state(p)['collected'])==3
 p.wait_for_timeout(450);p.screenshot(path=str(ROOT/'touch-finish.png'))
 p.locator('#again').tap();p.set_viewport_size({'width':1024,'height':768});p.locator('#mode').tap();assert state(p)['edit']
 # Existing pencil editor still accepts touch input; undo/redo still work.
 p.locator('[data-tool=pen]').tap();box=p.locator('canvas').bounding_box();p.touchscreen.tap(box['x']+box['width']*.35,box['y']+box['height']*.35);assert len(state(p)['ink'])==1
 p.locator('#undo').tap();assert len(state(p)['ink'])==0;p.locator('#redo').tap();assert len(state(p)['ink'])==1
 p.locator('#mode').tap();assert not state(p)['edit'] and not state(p)['lantern']
 assert not errors,errors
 print('PASS touch emulator: race, fog, start pickup, real touch drag, cell taps, finish, iPad-size pencil editor, undo/redo',flush=True)
 context.close();b.close()
