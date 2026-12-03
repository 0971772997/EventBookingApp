import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getInterest } from '../../constants/interests';
import { formatCount } from '../../utils/time';

const PRIMARY = '#5669FF';

// Thanh tiêu đề: nút back + tiêu đề + nút bên phải (tuỳ chọn)
export function ScreenHeader({ title, onBack, rightIcon, onRightPress }) {
  return (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        {onBack && (
          <TouchableOpacity onPress={onBack} hitSlop={10} style={{ marginRight: 12 }}>
            <Ionicons name="arrow-back" size={24} color="#120D26" />
          </TouchableOpacity>
        )}
        {!!title && <Text style={styles.headerTitle}>{title}</Text>}
      </View>
      {rightIcon ? (
        <TouchableOpacity onPress={onRightPress} hitSlop={10}>
          <Ionicons name={rightIcon} size={22} color="#120D26" />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

// Avatar + tên + Following | Followers
export function ProfileHeader({ profile, followers, following }) {
  return (
    <View style={styles.profileHeader}>
      <Image source={{ uri: profile?.avatar }} style={styles.avatar} />
      <Text style={styles.name}>{profile?.fullName}</Text>
      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={styles.statNum}>{formatCount(following)}</Text>
          <Text style={styles.statLabel}>Following</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={styles.statNum}>{formatCount(followers)}</Text>
          <Text style={styles.statLabel}>Followers</Text>
        </View>
      </View>
    </View>
  );
}

// Đoạn văn có "Read More"
export function ExpandableText({ text, limit = 150, style }) {
  const [expanded, setExpanded] = useState(false);
  const content = text || '';
  const isLong = content.length > limit;
  const shown = expanded || !isLong ? content : `${content.slice(0, limit).trim()}... `;
  return (
    <Text style={[styles.bodyText, style]}>
      {shown}
      {isLong && (
        <Text style={styles.readMore} onPress={() => setExpanded(!expanded)}>
          {expanded ? ' Read Less ▴' : 'Read More ▾'}
        </Text>
      )}
    </Text>
  );
}

// Các chip sở thích; nếu có onToggle thì có thể chọn/bỏ chọn
export function InterestChips({ interests = [], allKeys, onToggle }) {
  const keys = allKeys || interests;
  if (!keys.length) {
    return <Text style={styles.emptyText}>Chưa chọn sở thích nào.</Text>;
  }
  return (
    <View style={styles.chipWrap}>
      {keys.map((key) => {
        const item = getInterest(key);
        const active = !onToggle || interests.includes(key);
        return (
          <TouchableOpacity
            key={key}
            disabled={!onToggle}
            activeOpacity={0.8}
            onPress={() => onToggle && onToggle(key)}
            style={[
              styles.chip,
              active
                ? { backgroundColor: item.color, borderColor: item.color }
                : { backgroundColor: '#FFF', borderColor: '#E4DFDF' },
            ]}
          >
            {onToggle && active && (
              <Ionicons name="checkmark" size={13} color="#FFF" style={{ marginRight: 4 }} />
            )}
            <Text style={[styles.chipText, !active && { color: '#747688' }]}>{item.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

// Hiển thị / chọn số sao
export function StarRating({ rating = 0, size = 14, onChange, gap = 3 }) {
  return (
    <View style={{ flexDirection: 'row' }}>
      {[1, 2, 3, 4, 5].map((n) => {
        const icon = rating >= n ? 'star' : rating >= n - 0.5 ? 'star-half' : 'star-outline';
        const star = <Ionicons name={icon} size={size} color="#F0A93B" style={{ marginRight: gap }} />;
        return onChange ? (
          <TouchableOpacity key={n} onPress={() => onChange(n)} hitSlop={6}>
            {star}
          </TouchableOpacity>
        ) : (
          <View key={n}>{star}</View>
        );
      })}
    </View>
  );
}

// Nút viền (Edit Profile, Messages) và nút đặc (Follow)
export function OutlineButton({ icon, label, onPress, style }) {
  return (
    <TouchableOpacity style={[styles.outlineBtn, style]} onPress={onPress} activeOpacity={0.8}>
      <Ionicons name={icon} size={18} color={PRIMARY} style={{ marginRight: 8 }} />
      <Text style={styles.outlineText}>{label}</Text>
    </TouchableOpacity>
  );
}

export function FilledButton({ icon, label, onPress, style, disabled }) {
  return (
    <TouchableOpacity
      style={[styles.filledBtn, disabled && { opacity: 0.6 }, style]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.85}
    >
      <Ionicons name={icon} size={18} color="#FFF" style={{ marginRight: 8 }} />
      <Text style={styles.filledText}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  headerTitle: { fontSize: 24, fontWeight: '500', color: '#120D26' },

  profileHeader: { alignItems: 'center', marginTop: 8 },
  avatar: { width: 96, height: 96, borderRadius: 48, backgroundColor: '#EEE' },
  name: { fontSize: 24, fontWeight: '500', color: '#120D26', marginTop: 18 },
  statsRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  stat: { alignItems: 'center', paddingHorizontal: 24 },
  statNum: { fontSize: 16, fontWeight: '600', color: '#120D26' },
  statLabel: { fontSize: 14, color: '#747688', marginTop: 4 },
  statDivider: { width: 1, height: 32, backgroundColor: '#DDDDDD' },

  bodyText: { fontSize: 15, color: '#3C3E56', lineHeight: 25 },
  readMore: { color: PRIMARY, fontWeight: '500' },
  emptyText: { color: '#9D9898', fontSize: 14 },

  chipWrap: { flexDirection: 'row', flexWrap: 'wrap' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 18,
    marginRight: 8,
    marginBottom: 10,
  },
  chipText: { color: '#FFF', fontSize: 13, fontWeight: '500' },

  outlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 50,
    borderWidth: 1.5,
    borderColor: PRIMARY,
    borderRadius: 10,
    paddingHorizontal: 22,
  },
  outlineText: { color: PRIMARY, fontSize: 16, fontWeight: '500' },
  filledBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 50,
    backgroundColor: PRIMARY,
    borderRadius: 10,
    paddingHorizontal: 22,
  },
  filledText: { color: '#FFF', fontSize: 16, fontWeight: '500' },
});
