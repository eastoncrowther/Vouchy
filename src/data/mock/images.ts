import type { RemoteImage } from '../models';

/** Free-to-use Unsplash photos, sized for phones and served as WebP/AVIF where supported. */
function unsplash(photoId: string, blurhash: string): RemoteImage {
  return {
    uri: `https://images.unsplash.com/photo-${photoId}?w=1080&q=75&auto=format&fit=crop`,
    blurhash,
  };
}

export const images = {
  pizza: unsplash('1565299624946-b28f40a0ae38', 'LoI:s|~9R+xGxYsmjuf7aeaejZjZ'),
  pizzaRustic: unsplash('1513104890138-7c749659a591', 'L9F;Al0$x[~AMzxtn+Eg9_Efe.xF'),
  burger: unsplash('1568901346375-23c9450c58cd', 'L9E1]T~A0V5VDOV@0}I:^kS5tk%1'),
  tacos: unsplash('1551504734-5ee1c4a1479b', 'LREMate.BFkY.ToeXAt7E3WVrpRj'),
  sharedPlates: unsplash('1504674900247-0877df9cc836', 'LDFh-I=_rY-j~ooxxaxakZI:IqVz'),
  latteArt: unsplash('1495474472287-4d71bcdd2085', 'LADlG^-o0MNa_MxaNwE29vxt-p9u'),
  coffeeCups: unsplash('1509042239860-f550ce710b93', 'LEGbee_3ui^*%K00E0DixI9ZM}$*'),
  cookies: unsplash('1558961363-fa8fdf82db35', 'L5CFV60h0o#7PU01}@^iBCRP-8S#'),
  layerCake: unsplash('1565958011703-44f9829ba187', 'LDGRhz^,01xU~9-oK3IB01xu^*R5'),
  iceCream: unsplash('1497034825429-c343d7c6a68f', 'LVRUj6.S}fwF?Zs:WAM}p0a$RioJ'),
  cupcakes: unsplash('1486427944299-d1955d23e34d', 'LXMa-NnjV[o#Q7bHayW=$,fkWBju'),
  cinema: unsplash('1489599849927-2ee91cede3ba', 'L04,]%=KvM$60dJ7PAN[1]NuaKbG'),
  concert: unsplash('1514525253161-7a46d19cd819', 'Lc8iPX,*z}xJt:t1nTogImOGORR~'),
  arcade: unsplash('1511512578047-dfb367046420', 'LP3v,fScrUWBtpSdrUWEoPX8nLWY'),
  barber: unsplash('1503951914875-452162b0f3f1', 'L36HM;0L^j0f^jIpR+NH0M~B0f?G'),
  salon: unsplash('1560066984-138dadb4c035', 'LRH_=Bj[-;xu~qD%WBj[j[-;ofM{'),
  spa: unsplash('1544161515-4ab6ce6db874', 'LLMQ6OksT1?v?wIBDiV?Mbx[IUeT'),
  carWash: unsplash('1520340356584-f9917d1eea6f', 'LlIX%Ai^~qInxtnhxut7-pxus:a{'),
  apparel: unsplash('1441986300917-64674bd600d8', 'L8Acxh%NR%oe~qxvWBWVIoRjf5t6'),
  garden: unsplash('1416879595882-3373a0480b5b', 'LJBgJK4mMc_4xus:Rj%3?wV?M{t8'),
  produce: unsplash('1542838132-92c53300491e', 'LJDI:IpFtet2%LWBNaay~Tt6xrjs'),
  sandwich: unsplash('1528735602780-2552fd46c7af', 'LLGkgz039Z-S}=9bI@nN4;xB%Mo0'),
  friedChicken: unsplash('1626082927389-6cd097cdc6ec', 'LCG@Y%T|2w~ANd~AEgr=yDJAM{nO'),
  petGrooming: unsplash('1516734212186-a967f81ad0d7', 'LNIOa^?w?wM{?vfkayV?NGRPRiWB'),
  cleaning: unsplash('1581578731548-c64695cc6952', 'LGEyb@%#00?a~q%gR-t7IoWA%2xv'),
  gym: unsplash('1534438327276-14e5300c3a48', 'LOEyVt4.t8ad_NM{ozWAWBW=WBof'),
} as const satisfies Record<string, RemoteImage>;
