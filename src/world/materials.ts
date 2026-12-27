import { MeshBasicMaterial, MeshStandardMaterial } from 'three';
import { glow, paint } from './Builder';
import { contactShadow, grass, stoneTiles, woodFloor } from './textures';

export function createMaterials() {
  const outdoor = (material: MeshStandardMaterial) => {
    material.userData.shadows = true;
    return material;
  };
  const materials = {
    outGold: outdoor(paint('#b89b5e', 0.35, { metalness: 0.7 })),
    outMetal: outdoor(paint('#2b2f38', 0.45, { metalness: 0.6 })),
    outOak: outdoor(paint('#8a5f3c', 0.6)),
    dome: outdoor(paint('#5f8f86', 0.5, { metalness: 0.35 })),
    window: glow('#33465c'),
    outLamp: glow('#fff0cc'),
    plaster: paint('#efe6d4'),
    ceiling: paint('#f4eee2', 1, { emissive: '#4a453b' }),
    navy: paint('#1b2a4a', 0.8),
    facade: outdoor(paint('#d9ccb2', 0.9, { map: stoneTiles('#efe4cc', 5) })),
    stone: paint('#ffffff', 0.55, { map: stoneTiles('#ddd2bc') }),
    paving: outdoor(paint('#ffffff', 0.85, { map: stoneTiles('#c9bda6', 9) })),
    wood: paint('#ffffff', 0.55, { map: woodFloor() }),
    oak: paint('#8a5f3c', 0.6),
    gold: paint('#b89b5e', 0.35, { metalness: 0.7 }),
    metal: paint('#2b2f38', 0.45, { metalness: 0.6 }),
    canvas: paint('#e4dccb', 1),
    lawn: outdoor(paint('#ffffff', 1, { map: grass() })),
    bark: outdoor(paint('#5b4331', 1)),
    leaf: outdoor(paint('#4c6b3a', 1, { flatShading: true })),
    indoorLeaf: paint('#4c6b3a', 1, { flatShading: true }),
    hedge: outdoor(paint('#3f5a34', 1)),
    cream: outdoor(paint('#fbf1d6', 0.9)),
    portal: outdoor(paint('#f4c9ae', 0.9)),
    teal: outdoor(paint('#2c8a8c', 0.5)),
    white: outdoor(paint('#e8e4da', 0.85)),
    pot: outdoor(paint('#a8433d', 0.8)),
    flower: outdoor(paint('#c4548c', 1, { flatShading: true })),
    water: outdoor(paint('#4f9bb8', 0.2)),
    asphalt: outdoor(paint('#6d6b70', 1)),
    courtBlue: outdoor(paint('#4a9bd0', 0.9)),
    courtPink: outdoor(paint('#c08597', 0.9)),
    courtYellow: outdoor(paint('#e0b94f', 0.9)),
    lamp: glow('#fff0cc'),
    cyan: glow('#48c6d9'),
    shadow: new MeshBasicMaterial({ map: contactShadow(), transparent: true, depthWrite: false }),
  };
  const { outGold, outMetal, outOak, dome, facade, paving, lawn, bark, leaf, hedge } = materials;
  const { cream, portal, teal, white, pot, flower, water, asphalt } = materials;
  const { courtBlue, courtPink, courtYellow } = materials;
  /** Surfaces that darken and warm with the time of day. */
  const outdoors = [outGold, outMetal, outOak, dome, facade, paving, lawn, bark, leaf, hedge];
  outdoors.push(cream, portal, teal, white, pot, flower, water, asphalt);
  outdoors.push(courtBlue, courtPink, courtYellow);
  return { ...materials, outdoors };
}

export type Materials = ReturnType<typeof createMaterials>;
