exec(open('test/layers.py').read().split('layouts=[]')[0])
exec("def stroke"+open("test/layers.py").read().split("def stroke")[1].split('def color')[0])
for y in [50,130,210]:stroke(50,y,180,y)
C('stack7');C('layer2');C('draw7');stroke(55,95,165,135)
C('stack7');C('layer0');C('sel7')
get=lambda:E("JSON.stringify(artBoard.lines)")
base=get()
C('all8');assert E("$('all8').getAttribute('aria-pressed')==='true'")
stroke(80,130,104,153)
a,before=json.loads(get()),json.loads(base)
for j in range(3):
 assert abs((a[j]['v'][0]-before[j]['v'][0])-24)<2 and abs((a[j]['v'][1]-before[j]['v'][1])-23)<2
assert a[3]==before[3]
C('undo');assert get()==base
C('all8');C('cw7');C('grow7')
a=json.loads(get())
assert all(a[j]['v']!=before[j]['v'] for j in range(3)) and a[3]==before[3]
C('copy7');assert len(json.loads(get()))==7
C('del7');assert len(json.loads(get()))==4
for _ in range(4):C('undo')
assert get()==base
stroke(80,50,80,50);t.keyboard.down('Shift');stroke(80,210,80,210);t.keyboard.up('Shift')
C('del7');assert json.loads(get())==[before[1],before[3]]
C('undo');assert get()==base
C('stack7');C('lock0');C('sel7');assert E("$('all8').disabled")
assert not errors and not requests
print(json.dumps(dict(groupDrag=True,rotateScale=True,copyDelete=True,history=True,locked=True,shift=True,errors=errors,network=requests)))
b.close();p.stop()
