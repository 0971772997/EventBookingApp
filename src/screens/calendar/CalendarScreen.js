import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAllEvents } from '../../hooks/useFirestore';
import { dayKey, isSameDay, parseEventDate } from '../../utils/eventDate';

const PRIMARY = '#5669FF';
const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
// Màu cho các ngày có sự kiện & thẻ sự kiện (giống thiết kế Figma)
const PALETTE = [
  { dot: '#F0635A', card: '#F59762' },
  { dot: '#F59762', card: '#F0635A' },
  { dot: '#29D697', card: '#29D697' },
  { dot: '#7D67EE', card: '#A29EF0' },
  { dot: '#46CDFB', card: '#46CDFB' },
];
const colorFor = (index) => PALETTE[index % PALETTE.length];

function ordinal(n) {
  if (n % 100 >= 11 && n % 100 <= 13) return `${n}TH`;
  return `${n}${['TH', 'ST', 'ND', 'RD'][n % 10] || 'TH'}`;
}

export default function CalendarScreen({ navigation }) {
  const { events, loading } = useAllEvents();
  const today = new Date();
  const [cursor, setCursor] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState(today);

  // Gom sự kiện theo ngày (realtime theo Firestore)
  const { byDay, undated } = useMemo(() => {
    const map = {};
    const noDate = [];
    events.forEach((e) => {
      const d = parseEventDate(e.date);
      if (!d) {
        noDate.push(e);
        return;
      }
      const key = dayKey(d);
      (map[key] = map[key] || []).push(e);
    });
    return { byDay: map, undated: noDate };
  }, [events]);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();

  const cells = useMemo(() => {
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevDays = new Date(year, month, 0).getDate();
    const list = [];
    for (let i = firstWeekday - 1; i >= 0; i--) {
      list.push({ date: new Date(year, month - 1, prevDays - i), inMonth: false });
    }
    for (let d = 1; d <= daysInMonth; d++) list.push({ date: new Date(year, month, d), inMonth: true });
    while (list.length % 7 !== 0) {
      const last = list[list.length - 1].date;
      list.push({
        date: new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1),
        inMonth: false,
      });
    }
    return list;
  }, [year, month]);

  const monthEventCount = useMemo(
    () =>
      cells
        .filter((c) => c.inMonth)
        .reduce((sum, c) => sum + (byDay[dayKey(c.date)]?.length || 0), 0),
    [cells, byDay]
  );

  const selectedEvents = byDay[dayKey(selected)] || [];

  const changeMonth = (delta) => setCursor(new Date(year, month + delta, 1));
  const goToday = () => {
    setCursor(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelected(today);
  };

  const renderCell = ({ date, inMonth }, index) => {
    const dayEvents = byDay[dayKey(date)] || [];
    const isSelected = isSameDay(date, selected);
    const isToday = isSameDay(date, today);
    const hasEvent = dayEvents.length > 0;
    const color = colorFor(date.getDate()).dot;
    return (
      <TouchableOpacity
        key={index}
        style={styles.cell}
        onPress={() => {
          setSelected(date);
          if (!inMonth) setCursor(new Date(date.getFullYear(), date.getMonth(), 1));
        }}
      >
        <View
          style={[
            styles.dayCircle,
            hasEvent && { backgroundColor: color },
            isSelected && styles.daySelected,
            isToday && !isSelected && !hasEvent && styles.dayToday,
          ]}
        >
          <Text
            style={[
              styles.dayText,
              !inMonth && styles.dayTextMuted,
              (hasEvent || isSelected) && styles.dayTextLight,
              isToday && !isSelected && !hasEvent && { color: PRIMARY, fontWeight: '700' },
            ]}
          >
            {date.getDate()}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={10}>
            <Ionicons name="arrow-back" size={24} color="#120D26" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Calendar</Text>
        </View>
        <TouchableOpacity style={styles.todayBtn} onPress={goToday}>
          <Text style={styles.todayText}>Today</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        {/* Month switcher */}
        <View style={styles.monthRow}>
          <TouchableOpacity onPress={() => changeMonth(-1)} hitSlop={10} style={styles.arrowBtn}>
            <Ionicons name="chevron-back" size={20} color="#120D26" />
          </TouchableOpacity>
          <View style={{ alignItems: 'center' }}>
            <Text style={styles.monthText}>
              {MONTHS[month]} {year}
            </Text>
            <Text style={styles.monthSub}>
              {monthEventCount} event{monthEventCount === 1 ? '' : 's'}
            </Text>
          </View>
          <TouchableOpacity onPress={() => changeMonth(1)} hitSlop={10} style={styles.arrowBtn}>
            <Ionicons name="chevron-forward" size={20} color="#120D26" />
          </TouchableOpacity>
        </View>

        {/* Grid */}
        <View style={styles.calendarCard}>
          <View style={styles.weekRow}>
            {WEEK.map((w) => (
              <Text key={w} style={styles.weekText}>
                {w}
              </Text>
            ))}
          </View>
          {loading ? (
            <ActivityIndicator color={PRIMARY} style={{ marginVertical: 60 }} />
          ) : (
            <View style={styles.grid}>{cells.map(renderCell)}</View>
          )}
        </View>

        {/* Selected day */}
        <View style={styles.dayHeader}>
          <View style={styles.dayBadge}>
            <Text style={styles.dayBadgeMonth}>{MONTHS[selected.getMonth()].slice(0, 3).toUpperCase()}</Text>
            <Text style={styles.dayBadgeNum}>{selected.getDate()}</Text>
          </View>
          <Text style={styles.dayHeaderText}>
            {WEEK[selected.getDay()].toUpperCase()}, {ordinal(selected.getDate())}{' '}
            {MONTHS[selected.getMonth()].toUpperCase()}, {selected.getFullYear()}
          </Text>
        </View>

        {selectedEvents.length === 0 ? (
          <View style={styles.noEvent}>
            <Ionicons name="calendar-clear-outline" size={40} color="#D6D9F5" />
            <Text style={styles.noEventText}>Không có sự kiện nào trong ngày này</Text>
            <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('AddEvent')}>
              <Ionicons name="add" size={18} color="#FFF" />
              <Text style={styles.addBtnText}>Create Event</Text>
            </TouchableOpacity>
          </View>
        ) : (
          selectedEvents.map((item, i) => (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.85}
              style={[styles.eventCard, { backgroundColor: colorFor(i + selected.getDate()).card }]}
              onPress={() => navigation.navigate('EventDetails', { eventData: item })}
            >
              <Image
                source={{ uri: item.image || 'https://picsum.photos/200' }}
                style={styles.eventImg}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.eventTitle} numberOfLines={2}>
                  {item.title || 'Event'}
                </Text>
                {!!item.time && <Text style={styles.eventMeta}>{item.time}</Text>}
                <View style={styles.eventLoc}>
                  <Ionicons name="location" size={13} color="rgba(255,255,255,0.85)" />
                  <Text style={styles.eventMeta} numberOfLines={1}>
                    {item.location || '—'}
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#FFF" />
            </TouchableOpacity>
          ))
        )}

        {undated.length > 0 && (
          <Text style={styles.undatedNote}>
            {undated.length} sự kiện có ngày không đúng định dạng nên không hiển thị trên lịch.
          </Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  headerTitle: { fontSize: 24, fontWeight: '500', color: '#120D26', marginLeft: 12 },
  todayBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: '#EEF0FF',
  },
  todayText: { color: PRIMARY, fontWeight: '600', fontSize: 13 },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 40,
    marginTop: 8,
    marginBottom: 12,
  },
  arrowBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F7F8FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  monthText: { fontSize: 18, fontWeight: '600', color: '#120D26' },
  monthSub: { fontSize: 12, color: '#747688', marginTop: 2 },
  calendarCard: {
    marginHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 18,
    backgroundColor: '#FFF',
    shadowColor: '#505588',
    shadowOpacity: 0.08,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  weekRow: { flexDirection: 'row', marginBottom: 6 },
  weekText: { flex: 1, textAlign: 'center', fontSize: 13, color: '#120D26', fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 5 },
  dayCircle: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  daySelected: { backgroundColor: PRIMARY },
  dayToday: { borderWidth: 1.5, borderColor: PRIMARY },
  dayText: { fontSize: 14, color: '#120D26' },
  dayTextMuted: { color: '#C4C4C4' },
  dayTextLight: { color: '#FFF', fontWeight: '600' },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginTop: 24,
    marginBottom: 12,
  },
  dayBadge: {
    width: 42,
    height: 46,
    borderRadius: 10,
    backgroundColor: '#EEF0FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  dayBadgeMonth: { fontSize: 10, color: PRIMARY, fontWeight: '700' },
  dayBadgeNum: { fontSize: 18, color: PRIMARY, fontWeight: '700' },
  dayHeaderText: { fontSize: 14, fontWeight: '600', color: '#120D26', letterSpacing: 0.5 },
  eventCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 24,
    marginBottom: 12,
    padding: 10,
    borderRadius: 16,
  },
  eventImg: { width: 64, height: 64, borderRadius: 12, marginRight: 12, backgroundColor: '#EEE' },
  eventTitle: { fontSize: 16, fontWeight: '600', color: '#FFF' },
  eventLoc: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  eventMeta: { fontSize: 13, color: 'rgba(255,255,255,0.9)', marginLeft: 3, marginTop: 2 },
  noEvent: { alignItems: 'center', paddingVertical: 20 },
  noEventText: { fontSize: 14, color: '#747688', marginTop: 8 },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PRIMARY,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 16,
  },
  addBtnText: { color: '#FFF', fontWeight: '600', marginLeft: 6 },
  undatedNote: {
    fontSize: 12,
    color: '#9D9898',
    textAlign: 'center',
    marginTop: 16,
    paddingHorizontal: 30,
  },
});
