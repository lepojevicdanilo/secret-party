import { collection, doc, getDocs, setDoc, writeBatch } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { encodeNightReport } from "@/lib/nightReport";
import { nightSummary } from "@/lib/clubStudio";

export const archiveCollections = ["reservations","orders","tableSessions","serviceRequests","partyNights","partyWall","tables"];

export async function archiveAndReset(title, progress) {
  const snapshots=[];
  for(const name of archiveCollections) snapshots.push([name,await getDocs(collection(db,name))]);
  const archive=doc(collection(db,"partyArchives"));
  const counts=Object.fromEntries(snapshots.map(([name,snap])=>[name,snap.size]));
  const orders=snapshots.find(([name])=>name==="orders")[1].docs.map(d=>d.data());
  await setDoc(archive,{title,createdAt:Date.now(),status:"Priprema",counts,report:encodeNightReport(nightSummary(orders,0,Date.now()))});
  for(const [name,snap] of snapshots) {
    progress("Arhiviranje · "+name);
    for(let i=0;i<snap.docs.length;i+=150) {
      const batch=writeBatch(db);
      for(const entry of snap.docs.slice(i,i+150)) batch.set(doc(archive,name,entry.id),entry.data());
      await batch.commit();
    }
  }
  await setDoc(archive,{status:"Arhivirano",archivedAt:Date.now()},{merge:true});
  // Only clear the documents captured in the completed archive.
  for(const [name,snap] of snapshots) {
    progress("Reset · "+name);
    for(let i=0;i<snap.docs.length;i+=300) {
      const batch=writeBatch(db);
      for(const entry of snap.docs.slice(i,i+300)) {
        if(name==="tables") batch.set(entry.ref,{occupied:false,reservationName:"",reservationId:null,activeSessionId:null,lastSessionId:null,waiter:""},{merge:true});
        else batch.delete(entry.ref);
      }
      await batch.commit();
    }
  }
  await setDoc(archive,{resetAt:Date.now()},{merge:true});
  return archive.id;
}
