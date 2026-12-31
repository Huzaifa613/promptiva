export interface AdsterraBannerConfig {
  id: string;
  name: string;
  key: string;
  width: number;
  height: number;
  src: string;
  sizeClass: string;
}

export const ADSTERRA_SCRIPTS = {
  popunder: {
    id: '33214229',
    name: 'Popunder_1',
    src: 'https://afders.org/1/80b10accfc650454c8e5427b1ccadc89',
  },
  socialBar: {
    id: '33214232',
    name: 'SocialBar_1',
    src: 'https://bicea.org/14/0679d289daa335cc58ce81da97ad0221',
  },
  nativeBanner: {
    id: '33214230',
    name: 'NativeBanner_1',
    src: 'https://bicea.org/21/ac99e6368f2b914e34d42909f31c54e9',
    containerId: 'container-ac99e6368f2b914e34d42909f31c54e9',
  },
  smartlink: {
    id: '33214231',
    name: 'Smartlink_1',
    url: 'https://arwf.org/4/d6abc164779d390fc4028fa85afbf5c4',
  },
} as const;

export const ADSTERRA_BANNERS: Record<
  '468x60' | '300x250' | '160x300' | '160x600' | '320x50' | '728x90',
  AdsterraBannerConfig
> = {
  '468x60': {
    id: '33214233',
    name: '468x60_1',
    key: '289d4b3362fc642591f728738d3f0179',
    width: 468,
    height: 60,
    src: 'https://bicea.org/22/289d4b3362fc642591f728738d3f0179',
    sizeClass: 'w-[468px] h-[60px]',
  },
  '300x250': {
    id: '33214234',
    name: '300x250_1',
    key: '70666b0f3e939435c77bfc5d9d779f16',
    width: 300,
    height: 250,
    src: 'https://bicea.org/22/70666b0f3e939435c77bfc5d9d779f16',
    sizeClass: 'w-[300px] h-[250px]',
  },
  '160x300': {
    id: '33214235',
    name: '160x300_1',
    key: '4b729347fb2b39e50813157e0c8ef6d9',
    width: 160,
    height: 300,
    src: 'https://bicea.org/22/4b729347fb2b39e50813157e0c8ef6d9',
    sizeClass: 'w-[160px] h-[300px]',
  },
  '160x600': {
    id: '33214236',
    name: '160x600_1',
    key: '842ad1a0bd4d9d0a59e9b39fa2f431d5',
    width: 160,
    height: 600,
    src: 'https://bicea.org/22/842ad1a0bd4d9d0a59e9b39fa2f431d5',
    sizeClass: 'w-[160px] h-[600px]',
  },
  '320x50': {
    id: '33214237',
    name: '320x50_1',
    key: 'a96d82033784408c7b70c6dde51a432e',
    width: 320,
    height: 50,
    src: 'https://bicea.org/22/a96d82033784408c7b70c6dde51a432e',
    sizeClass: 'w-[320px] h-[50px]',
  },
  '728x90': {
    id: '33214238',
    name: '728x90_1',
    key: 'e8a022bd2b5c7a7b5826f91192faf09b',
    width: 728,
    height: 90,
    src: 'https://bicea.org/22/e8a022bd2b5c7a7b5826f91192faf09b',
    sizeClass: 'w-[728px] h-[90px]',
  },
};

export type AdsterraBannerSize = keyof typeof ADSTERRA_BANNERS;
