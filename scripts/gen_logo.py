import math, sys
from PIL import Image
INK=(42,27,61,255); CRUST=(217,144,74,255); BODY=(255,210,63,255); CHOC=(138,90,50,255); DARK=(75,46,30,255); KREM=(255,243,217,255)
def logo(size=32):
    im=Image.new('RGBA',(size,size),(0,0,0,0)); px=im.load()
    cx=cy=15.5; R=12.6
    for y in range(size):
        for x in range(size):
            dx,dy=x-cx,y-cy
            # irisan kanan atas ditarik keluar 2px
            ang=math.degrees(math.atan2(-dy,dx))
            off=(0<=ang<=90)
            if off:
                dx,dy=dx-2.5,dy+2.5
                if dx<0.5 or dy>-0.5: continue
            r=math.hypot(dx,dy)
            if r>R: continue
            col=BODY
            if r>R-2.2: col=CRUST
            elif (int(x*7+y*13)%11==0) and r<R-3: col=CHOC
            elif (int(x*5+y*3)%17==0) and r<R-3: col=DARK
            # garis potong (sumbu)
            if (abs(dx)<=0.6 or abs(dy)<=0.6) and not off: col=INK
            px[x,y]=col
    # outline 4-arah
    src=im.copy(); s=src.load()
    for y in range(size):
        for x in range(size):
            if s[x,y][3]==0:
                for ax,ay in ((1,0),(-1,0),(0,1),(0,-1)):
                    X,Y=x+ax,y+ay
                    if 0<=X<size and 0<=Y<size and s[X,Y][3] and s[X,Y]!=INK:
                        px[x,y]=INK; break
    return im
out=sys.argv[1]
L=logo(); L.save(f'{out}/logo.png')
L.resize((256,256),Image.NEAREST).save(f'{out}/logo-256.png')
def padded(n,scale,bg=KREM):
    c=Image.new('RGBA',(n,n),bg); l=L.resize((32*scale,32*scale),Image.NEAREST); o=(n-32*scale)//2; c.alpha_composite(l,(o,o)); return c
padded(180,5).convert('RGB').save(f'{out}/apple-icon.png')
padded(512,14).save(f'{out}/icon-512.png')
padded(192,5).save(f'{out}/icon-192.png')
ico=Image.new('RGBA',(32,32),(0,0,0,0)); ico.alpha_composite(L)
ico.save(f'{out}/favicon.ico',sizes=[(16,16),(32,32),(48,48)])
print('ok')
