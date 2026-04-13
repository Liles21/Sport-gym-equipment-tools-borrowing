function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function sanitizeImageInput(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();

  if (!trimmed) {
    return null;
  }

  if (trimmed.startsWith('/') || trimmed.startsWith('data:image/') || trimmed.startsWith('blob:')) {
    return trimmed;
  }

  if (isHttpUrl(trimmed)) {
    return trimmed;
  }

  return null;
}

export function getSafeImageSrc(value: string | null | undefined): string | null {
  return sanitizeImageInput(value);
}

const DEFAULT_EQUIPMENT_IMAGE =
  'https://images.pexels.com/photos/416778/pexels-photo-416778.jpeg?auto=compress&cs=tinysrgb&w=1200';

const exactEquipmentImageMap: Record<string, string> = {
  basketball: 'https://images.pexels.com/photos/1752757/pexels-photo-1752757.jpeg?auto=compress&cs=tinysrgb&w=1200',
  football: 'https://images.pexels.com/photos/46798/the-ball-stadion-football-the-pitch-46798.jpeg?auto=compress&cs=tinysrgb&w=1200',
  volleyball: 'https://images.pexels.com/photos/1263426/pexels-photo-1263426.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'soccer ball': 'https://images.pexels.com/photos/274506/pexels-photo-274506.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'medicine ball 8kg': 'https://images.pexels.com/photos/6456291/pexels-photo-6456291.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'tennis racket': 'https://images.pexels.com/photos/1432034/pexels-photo-1432034.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'badminton racket': 'https://images.pexels.com/photos/8007402/pexels-photo-8007402.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'table tennis paddle': 'https://images.pexels.com/photos/6203527/pexels-photo-6203527.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'squash racket': 'https://images.pexels.com/photos/8224770/pexels-photo-8224770.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'dumbbell 10kg': 'https://images.pexels.com/photos/949126/pexels-photo-949126.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'dumbbell 20kg': 'https://images.pexels.com/photos/841130/pexels-photo-841130.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'dumbbell set 5kg': 'https://images.pexels.com/photos/669584/pexels-photo-669584.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'kettlebell 12kg': 'https://images.pexels.com/photos/416717/pexels-photo-416717.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'barbell 20kg': 'https://images.pexels.com/photos/1552242/pexels-photo-1552242.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'weight plate 10kg': 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=1200&q=80',
  'yoga mat': 'https://images.pexels.com/photos/4056723/pexels-photo-4056723.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'pilates mat': 'https://images.pexels.com/photos/3822622/pexels-photo-3822622.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'foam roller': 'https://images.pexels.com/photos/3757376/pexels-photo-3757376.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'exercise ball': 'https://images.pexels.com/photos/4498606/pexels-photo-4498606.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'jump rope': 'https://images.pexels.com/photos/45056/pexels-photo-45056.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'resistance band set': 'https://images.pexels.com/photos/4164761/pexels-photo-4164761.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'agility ladder': 'https://images.pexels.com/photos/1552252/pexels-photo-1552252.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'cones set': 'https://images.pexels.com/photos/1552106/pexels-photo-1552106.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'gym gloves': 'https://images.pexels.com/photos/4761792/pexels-photo-4761792.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'yoga block': 'https://images.pexels.com/photos/3823063/pexels-photo-3823063.jpeg?auto=compress&cs=tinysrgb&w=1200',
};

const keywordImageMap: Array<{keyword: string; src: string}> = [
  {
    keyword: 'volleyball',
    src: 'https://images.pexels.com/photos/1263426/pexels-photo-1263426.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    keyword: 'football',
    src: 'https://images.pexels.com/photos/46798/the-ball-stadion-football-the-pitch-46798.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    keyword: 'basketball',
    src: 'https://images.pexels.com/photos/1752757/pexels-photo-1752757.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    keyword: 'medicine ball',
    src: 'https://images.pexels.com/photos/6456291/pexels-photo-6456291.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    keyword: 'tennis',
    src: 'https://images.pexels.com/photos/1432034/pexels-photo-1432034.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    keyword: 'badminton',
    src: 'https://images.pexels.com/photos/8007402/pexels-photo-8007402.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    keyword: 'table tennis',
    src: 'https://images.pexels.com/photos/6203527/pexels-photo-6203527.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    keyword: 'squash',
    src: 'https://images.pexels.com/photos/8224770/pexels-photo-8224770.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    keyword: 'dumbbell',
    src: 'https://images.pexels.com/photos/949126/pexels-photo-949126.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    keyword: 'kettlebell',
    src: 'https://images.pexels.com/photos/416717/pexels-photo-416717.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    keyword: 'barbell',
    src: 'https://images.pexels.com/photos/841130/pexels-photo-841130.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    keyword: 'weight plate',
    src: 'https://images.pexels.com/photos/877444/pexels-photo-877444.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    keyword: 'yoga',
    src: 'https://images.pexels.com/photos/4056723/pexels-photo-4056723.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    keyword: 'pilates',
    src: 'https://images.pexels.com/photos/4056535/pexels-photo-4056535.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    keyword: 'foam roller',
    src: 'https://images.pexels.com/photos/3757376/pexels-photo-3757376.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    keyword: 'soccer',
    src: 'https://images.pexels.com/photos/274422/pexels-photo-274422.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    keyword: 'resistance',
    src: 'https://images.pexels.com/photos/4164761/pexels-photo-4164761.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    keyword: 'jump rope',
    src: 'https://images.pexels.com/photos/45056/pexels-photo-45056.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    keyword: 'agility ladder',
    src: 'https://images.pexels.com/photos/1552252/pexels-photo-1552252.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    keyword: 'cones',
    src: 'https://images.pexels.com/photos/274506/pexels-photo-274506.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    keyword: 'gloves',
    src: 'https://images.pexels.com/photos/163351/boxing-gloves-gym-training-fight-163351.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    keyword: 'exercise ball',
    src: 'https://images.pexels.com/photos/4498606/pexels-photo-4498606.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    keyword: 'block',
    src: 'https://images.pexels.com/photos/3823063/pexels-photo-3823063.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    keyword: 'racket',
    src: 'https://images.pexels.com/photos/8224770/pexels-photo-8224770.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    keyword: 'mat',
    src: 'https://images.pexels.com/photos/8436588/pexels-photo-8436588.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    keyword: 'weight',
    src: 'https://images.pexels.com/photos/4761779/pexels-photo-4761779.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
];

export function getEquipmentImageSrc(
  value: string | null | undefined,
  name?: string | null,
  category?: string | null
): string {
  const safe = getSafeImageSrc(value);
  if (safe) {
    return safe;
  }

  const normalizedName = (name || '').trim().toLowerCase();
  const exactMatch = exactEquipmentImageMap[normalizedName];
  if (exactMatch) {
    return exactMatch;
  }

  const lookup = `${name || ''} ${category || ''}`.toLowerCase();
  const match = keywordImageMap.find((item) => lookup.includes(item.keyword));

  return match?.src || DEFAULT_EQUIPMENT_IMAGE;
}