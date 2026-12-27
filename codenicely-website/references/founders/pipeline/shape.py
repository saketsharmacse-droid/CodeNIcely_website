import json, numpy as np
S="C:/Users/saket/AppData/Local/Temp/claude/s/155751043452/scratchpad/p7"
D=json.load(open(S+"/mp/landmarks.json"))
V=[];F=[];VT=[]
for l in open(S+"/dl/canon/canonical_face_model.obj"):
    t=l.split()
    if not t: continue
    if t[0]=="v": V.append([float(x) for x in t[1:4]])
    if t[0]=="vt": VT.append([float(x) for x in t[1:3]])
    if t[0]=="f": F.append([int(x.split("/")[0])-1 for x in t[1:4]])
C=np.array(V); F=np.array(F)
def proc(X, Y):
    """similarity transform taking X onto Y; returns aligned X, rotation"""
    mx,my=X.mean(0),Y.mean(0); A=X-mx; B=Y-my
    U,s,Vt=np.linalg.svd(A.T@B); d=np.sign(np.linalg.det(U@Vt))
    Dm=np.diag([1,1,d]); R=U@Dm@Vt; sc=(s*np.diag(Dm)).sum()/(A**2).sum()
    return sc*A@R+my, R
out={"canon":C.tolist(),"faces":F.tolist()}
for who in ("meghal","ujjwal"):
    al=[];info=[]
    for n,r in D.items():
        if not n.startswith(who): continue
        L=np.array(r["lm"])[:468]; w,h=r["w"],r["h"]
        X=np.c_[L[:,0]*w, -L[:,1]*h, -L[:,2]*w]
        A,R=proc(X,C)
        yaw=np.degrees(np.arctan2(R[0,2],R[2,2])); pitch=np.degrees(np.arcsin(-R[1,2]))
        bs=dict(r["bs"]); err=np.sqrt(((A-C)**2).sum(1)).mean()
        al.append(A); info.append((n,round(yaw,1),round(pitch,1),bs["jawOpen"],bs["mouthSmileLeft"],bs["eyeBlinkLeft"],round(err,3)))
    al=np.array(al)
    med=np.median(al,0)
    spread=np.sqrt(((al-med)**2).sum(2)).mean()
    out[who]={"mean":med.tolist(),"frames":info}
    print(who,len(al),"spread",round(spread,3),"dev from canon",round(np.sqrt(((med-C)**2).sum(1)).mean(),3))
    for i in sorted(info,key=lambda t:abs(t[1])+abs(t[2]))[:30]: print("  ",i)
json.dump(out,open(S+"/mp/shapes.json","w"))
