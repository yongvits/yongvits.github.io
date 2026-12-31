import {holidayHatLabels806} from './christmas805.js?v=80.6';
import {retroHats802,retroBags802,retroLabels802,retroPalette802} from './retro-accessories802.js?v=80.2';
import {earNames79} from './ears79.js?v=79.0';
import {mouthNames} from './face70.js?v=77.2';
import {ends} from './limbs57.js?v=57.0';
import {footwear} from './footwear.js?v=1.80';
import {lashNames} from './lashes.js?v=77.1';
import {styles} from './beard.js?v=80.6';
import {labels,colors} from './wardrobe.js?v=80.6';
import {faceNames} from './faces.js?v=53.0';
import {eyeNames,noseNames} from './features.js?v=1.83';
import {controls} from './blend.js?v=1.82';
import {hairNames} from './hairstyles.js?v=1.84';
import {browNames} from './brows.js';
import {glassesNames} from './glasses.js';
const pick=(key,label,values)=>({kind:'pick',key,label,values});
const range=(key,label)=>({kind:'range',key,label});
const palette=(key,label,values)=>({kind:'color',key,label,values});
export const panels=[
 ['Face Draw','✎',[]],
 ['Face','◉',[
 range('forehead','Forehead'),
 range('templeWidth','Temples'),
 range('cheekWidth','Cheeks'),
 range('chinWidth','Chin'),
 pick('face','Face shape',faceNames),
 range('jaw','Jaw width'),
 palette('skin','Skin tone',{'#f4c7a8':'Light','#df9d77':'Peach','#bc805d':'Honey','#8a583e':'Tan','#593a32':'Deep'})]],
 ['Eyes','◌',[
 pick('eyeShape','Eye shape',eyeNames),
 range('pupilSize','Pupil size'),range('shineX','Catchlight X'),range('shineY','Catchlight Y'),
 pick('lashStyle','Eyelashes',lashNames),range('lashLength','Lash length'),range('lashWeight','Lash thickness'),
 pick('pupil','Pupil shape',{round:'Round',slit:'Slender',wide:'Large'}),
 range('eyes','Eye size'),range('eyeAngle','Eye tilt'),range('spacing','Eye spacing'),range('eyeY','Eye height'),
 palette('iris','Iris color',{'#382b28':'Espresso','#48796c':'Green','#563c31':'Brown','#7194b0':'Blue','#82729a':'Purple','#c18a3e':'Amber'}),
 palette('pupilColor','Pupil / solid eye color',{'#2b232a':'Black','#653d30':'Chestnut','#286c70':'Teal','#4b75aa':'Blue','#7a5196':'Purple','#b65f55':'Rose','#b58736':'Gold'})]],
 ['Ears','◉',[pick('earShape79','Ear shape',earNames79),range('earSize79','Ear size'),range('earWidth79','Ear width'),range('earLength79','Ear length'),range('earThickness79','Ear thickness'),range('earSpread79','Ear spread'),range('earHeight79','Ear height'),range('earForward79','Front / back position'),range('earTilt79','Ear tilt')]],
 ['Brows','⌣',[
 palette('browColor','Brow color',colors),pick('brows','Brow shape',browNames),
 range('browSize','Brow size'),range('browAngle','Brow rotation'),range('browX','Brow horizontal position'),range('browGap','Brow spacing'),range('browY','Brow height')]],
 ['Mouth','◡',[
 pick('mouth','Mouth shape',mouthNames),
 palette('lipColor','Lip color',{'#b86c69':'Rose','#bb8175':'Nude','#8e514d':'Muted red','#c44c53':'Cherry','#9b4c77':'Berry',...colors}),
 palette('mouthInteriorColor','Interior color',{'#efa9ba':'Soft pink','#f6c6d2':'Baby pink','#d88a9e':'Rose','#ba6e86':'Berry','#f2a18d':'Peach','#ad789d':'Mauve','#ecd1cb':'Pale nude','#8d4f6a':'Deep plum'}),
 range('mouthY','Mouth height'),range('mouthWidth','Mouth width'),range('lipFullness','Lip thickness'),range('lipDepth','Lip depth 3D')]],
 ['Expressions','☺',[
 ...Object.entries(controls).map(([key,label])=>range(key,label)) ]],
 ['Skin details','∴',[
 pick('freckles','Freckles',{off:'No freckles',light:'Light',many:'Dense'}),
 pick('mole','Beauty mark',{off:'No beauty mark',left:'Left cheek',right:'Right cheek',lip:'Beside lips',eye:'Under eye'}),
 range('moleSize','Mark size'),range('moleX','Horizontal position'),range('moleY','Vertical position'),
 pick('blush','Blush',{off:'No blush',flush:'Soft flush',oval:'Oval',marks:'Hatching'})]],
 ['Hair','≋',[
 range('ombre','Ombré strength'),range('blendStart','Colour transition'),range('strandDetail','Strand detail'),
 palette('hairTip','Tip color',{'#e1a34f':'Honey','#efaaae':'Peony','#af87ce':'Iris','#84bde5':'Sky','#78b7a4':'Mint','#b54e2d':'Copper','#302432':'Ink'}),
 range('hairVolume','Hair volume'),range('crownHeight','Crown height'),range('hairLength','Loose hair length'),range('hairOffsetY791','Hair position · Up / down'),range('hairOffsetZ791','Hair position · Front / back'),range('hairThickness791','Hair thickness'),
 pick('hair','Hairstyle',hairNames),
 palette('hairColor','Root color',{'#342a38':'Black','#794f3d':'Brown','#c8905d':'Copper','#b86c82':'Pink','#688092':'Slate blue','#cbb38f':'Blonde'})]],
 ['Nose','◇',[pick('noseType','Nose shape',noseNames),range('nose','Nose size'),range('noseY','Nose height'),range('noseDepth','Nose depth · In / out')]],
 ['Accessories','◎',[pick('hat','Headwear',{none:'None',...holidayHatLabels806,...retroLabels802(retroHats802),cap:'Ball cap',cordCap:'Corduroy cap',plaidCap:'Plaid cap',pilot:'Pilot hood',trailHood:'Trail hood',festivalCrown:'Festival crown',bucket:'Bucket',beanie:'Beanie',lowCap:'Low-profile cap',beret:'Beret',wideBucket:'Wide brim',bow:'Ribbon bow'}),range('hatSize','Hat size'),range('hatLift','Height'),range('hatShift','Left / right'),range('hatDepth','Back / front'),range('hatTilt','Tilt'),palette('hatTint','Hat color',{...retroPalette802,...colors}),pick('bag','Bags',{none:'None',...retroLabels802(retroBags802),sling:'Crossbody',pack:'Backpack',boxPack:'Box backpack',chest:'Chest sling',flat:'Flat satchel',cub:'Cub pack',blossom:'Blossom'}),palette('bagTint','Bag color',{...retroPalette802,...colors}),pick('chain','Necklace',{none:'None',coin:'Medallion',pearl:'Pearls'}),pick('earStyle','Earrings',{none:'None',pearl:'Pearl',ring:'Hoop',sparkle:'Star drop',flower:'Daisy',double:'Double drop',bar:'Pendant'}),palette('earTint','Jewelry color',colors),pick('frames','Glasses',glassesNames),palette('frameColor','Frame color',{'#312d39':'Black','#995b42':'Copper','#b59956':'Gold','#617b98':'Blue'}),pick('facialHair','Facial hair',styles),palette('beardColor','Facial hair color',colors)]],
 ['Body','♙',[
 range('bodyMass','Body fullness'),range('armReach','Arm length'),
 pick('build','Body shape',{classic:'Classic',slim:'Slim',round:'Round',pear:'Wide hips',athletic:'Broad shoulders',hourglass:'Hourglass',square:'Straight build',tiny:'Petite'}),
 pick('handStyle','Hand style',{round:'Round hands',glove:'Cartoon gloves',four:'Four fingers'}),
 palette('gloveTint','Glove color',{'#f3e6d2':'Ivory','#ffffff':'White','#dae3ed':'Mist','#394963':'Navy','#a44447':'Brick','#315b51':'Forest',...colors}),
 range('handSize','Hand size'),range('footSize','Foot size'),range('volume','Limb volume'),
 ...Object.entries(ends).map(([key,label])=>range(key,label)),
 range('height','Body height'),range('width','Overall width'),range('headSize','Head size'),
 range('shoulders','Shoulders'),range('waist','Waist'),range('hips','Hips'),range('depth','Torso depth'),range('legs','Leg length'),range('torso','Torso length')]],
 ['Footwear','◒',[pick('footwear','Shoes',footwear),palette('shoeColor','Shoe color',colors)]],
 ['Clothing','♧',[
 pick('outfit','Wardrobe · Studio 29',labels),
 range('armLength','Arm Length'),range('yokaiBody','Yokai body bulk'),range('yokaiArms','Yokai arm thickness'),range('yokaiLegs','Yokai legs & feet'),
 range('monsterBody','Kaiju body bulk'),range('monsterArms','Kaiju arm thickness'),range('monsterLegs','Kaiju legs & feet'),
 palette('sleeveColor','Sleeve color',colors),palette('accentColor','Trim color',colors),
 palette('shirt','Fabric color',colors),
 palette('pants','Trousers, skirt or apron',colors)]]
];
