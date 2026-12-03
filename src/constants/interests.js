// Danh sách sở thích người dùng có thể chọn trong Profile
export const INTERESTS = [
  { key: 'games_online', label: 'Games Online', color: '#6B7AED' },
  { key: 'concert', label: 'Concert', color: '#EE544A' },
  { key: 'music', label: 'Music', color: '#FF8D5D' },
  { key: 'art', label: 'Art', color: '#7D67EE' },
  { key: 'movie', label: 'Movie', color: '#29D697' },
  { key: 'sports', label: 'Sports', color: '#F0635A' },
  { key: 'food', label: 'Food', color: '#F5A623' },
  { key: 'others', label: 'Others', color: '#39D1F2' },
];

export const getInterest = (key) =>
  INTERESTS.find((item) => item.key === key) || { key, label: key, color: '#747688' };
