"""Bake a face texture in the canonical mesh's UV layout from several photos,
each weighted per pixel by how squarely it sees that part of the face."""
import json, sys, numpy as np, cv2
S="C:/Users/saket/AppData/Local/Temp/claude/s/155751043452/scratchpad/p7"
D=json.load(open(S+"/mp/landmarks.json")); SH=json.load(open(S+"/mp/shapes.json"))
VT=[];F=[];FT=[]
for l in open(S+"/dl/canon/canonical_face_model.obj"):
    t=l.split()
    if not t: continue
    if t[0]=="vt": VT.append([float(x) for x in t[1:3]])
    if t[0]=="f":
        F.append([int(x.split("/")[0])-1 for x in t[1:4]]); FT.append([int(x.split("/")[1])-1 for x in t[1:4]])
VT=np.array(VT); F=np.array(F); FT=np.array(FT)
C=np.array(SH["canon"])
# vertex normals of the canonical mesh
N=np.zeros_like(C)
for f in F:
    n=np.cross(C[f[1]]-C[f[0]],C[f[2]]-C[f[0]]); N[f]+=n
N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
def proc(X,Y):
    mx,my=X.mean(0),Y.mean(0); A=X-mx; B=Y-my
    U,s,Vt=np.linalg.svd(A.T@B); d=np.sign(np.linalg.det(U@Vt)); Dm=np.diag([1,1,d]); return U@Dm@Vt
T=1024
who=sys.argv[1]; frames=[(a,float(b)) for a,b in (x.split(":") for x in sys.argv[2].split(","))]
acc=np.zeros((T,T,3)); wsum=np.zeros((T,T))
ref_stats=None
for name,q in frames:
    r=D[f"{who}__{name}"]; w,h=r["w"],r["h"]; L=np.array(r["lm"])[:468]
    img=cv2.imread(f"{S}/mp/refs/{who}__{name}").astype(np.float32)
    X=np.c_[L[:,0]*w,-L[:,1]*h,-L[:,2]*w]; R=proc(X,C)
    v=np.array([0,0,1.0])@R; v/=np.linalg.norm(v)
    vw=np.clip(N@v,0,1)**3*q  # per-vertex weight
    # match colour statistics to the first frame (Lab, over the face)
    lab=cv2.cvtColor(img.astype(np.uint8),cv2.COLOR_BGR2LAB).astype(np.float32)
    hull=cv2.convexHull((L[:,:2]*[w,h]).astype(np.int32)); m=np.zeros((h,w),np.uint8); cv2.fillConvexPoly(m,hull,1)
    st=(lab[m>0].mean(0),lab[m>0].std(0))
    if ref_stats is None: ref_stats=st
    else:
        lab=(lab-st[0])/st[1]*ref_stats[1]+ref_stats[0]
        img=cv2.cvtColor(np.clip(lab,0,255).astype(np.uint8),cv2.COLOR_LAB2BGR).astype(np.float32)
    src=L[:,:2]*[w,h]
    for f,ft in zip(F,FT):
        d=VT[ft]*[T,T]; d[:,1]=T-d[:,1]; s=src[f]
        x0,y0=np.floor(d.min(0)).astype(int); x1,y1=np.ceil(d.max(0)).astype(int)+1
        x0,y0=max(x0,0),max(y0,0); x1,y1=min(x1,T),min(y1,T)
        if x1<=x0 or y1<=y0: continue
        yy,xx=np.mgrid[y0:y1,x0:x1]; P=np.stack([xx+0.5,yy+0.5],-1)
        M=np.array([[d[0,0]-d[2,0],d[1,0]-d[2,0]],[d[0,1]-d[2,1],d[1,1]-d[2,1]]])
        if abs(np.linalg.det(M))<1e-9: continue
        b=np.einsum("ij,hwj->hwi",np.linalg.inv(M),P-d[2]); b=np.concatenate([b,1-b.sum(-1,keepdims=True)],-1)
        ins=(b>=-0.02).all(-1)
        if not ins.any(): continue
        sp=np.einsum("hwi,ij->hwj",b,s).astype(np.float32)
        smp=cv2.remap(img,sp[...,0],sp[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
        wt=(b@vw[f])*ins
        acc[y0:y1,x0:x1]+=smp*wt[...,None]; wsum[y0:y1,x0:x1]+=wt
tex=acc/np.maximum(wsum,1e-6)[...,None]
cover=wsum>1e-4
# skin colour from the cheeks (the region the UVs of cheek landmarks cover)
cheek=[50,280,101,330,123,352]
cs=np.array([tex[int(T-VT[i][1]*T),int(VT[i][0]*T)] for i in cheek]); skin=np.median(cs,0)
tex[~cover]=skin
# fill a margin outward so mip-mapping never bleeds the backdrop in
k=np.ones((5,5),np.uint8)
for _ in range(12):
    dil=cv2.dilate(tex.astype(np.float32),k); grow=cv2.dilate(cover.astype(np.uint8),k)>0
    nw=grow&~cover; tex[nw]=dil[nw]; cover=grow
cv2.imwrite(f"{S}/mp/{who}-tex-raw.png",tex.clip(0,255).astype(np.uint8))
print(who,"skin BGR",skin.round())
json.dump({"skin":skin[::-1].round().tolist()},open(f"{S}/mp/{who}-skin.json","w"))
