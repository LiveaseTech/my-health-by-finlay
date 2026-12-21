import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useRef, useState } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
  type LayoutChangeEvent,
} from 'react-native';
import Svg, { Polyline } from 'react-native-svg';
import {
  FEMALE_TURNTABLE,
  MALE_TURNTABLE,
  SIDE_ANGLES,
  sideFromAngle,
  type BodyStageMode,
  type GenderId,
  type PainStroke,
  type TouchPin,
} from '../lib/guided-body';

export const MAX_MOBILE_ZOOM = 6;

interface MobileBodyStageProps {
  gender: GenderId;
  onChangeGender: (gender: GenderId) => void;
  angle: number;
  onChangeAngle: (angle: number) => void;
  pins: TouchPin[];
  strokes: PainStroke[];
  onAddPin: (pin: TouchPin) => void;
  onAddStroke: (stroke: PainStroke) => void;
  onUndoMark: () => void;
  onClearMarks: () => void;
  stageHeight?: number;
}

export function MobileBodyStage({
  gender,
  onChangeGender,
  angle,
  onChangeAngle,
  pins,
  strokes,
  onAddPin,
  onAddStroke,
  onUndoMark,
  onClearMarks,
  stageHeight = 330,
}: MobileBodyStageProps) {
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [mode, setMode] = useState<BodyStageMode>('navigate');
  const [stageSize, setStageSize] = useState<{ w: number; h: number }>({
    w: 280,
    h: stageHeight,
  });
  const [activeStroke, setActiveStroke] = useState<PainStroke | null>(null);

  const dragRef = useRef<{
    startX: number;
    startY: number;
    startAngle: number;
    startPanX: number;
    startPanY: number;
    moved: boolean;
  } | null>(null);

  const side = sideFromAngle(angle);
  const frames = gender === 'female' ? FEMALE_TURNTABLE : MALE_TURNTABLE;
  const nearestIndex = Math.round((((angle % 360) + 360) % 360) / 45) % 8;
  const activeFrame = frames[nearestIndex];

  const visiblePins = pins.filter((p) => p.side === side);
  const visibleStrokes = strokes.filter((st) => st.side === side);

  function clampZoom(nextZoom: number) {
    const clamped = Math.max(1, Math.min(MAX_MOBILE_ZOOM, Math.round(nextZoom * 10) / 10));
    setZoom(clamped);
    if (clamped <= 1) {
      setPan({ x: 0, y: 0 });
    }
  }

  function toBodyPercent(locationX: number, locationY: number) {
    const cx = stageSize.w / 2;
    const cy = stageSize.h / 2;
    const u = cx + (locationX - cx - pan.x) / zoom;
    const v = cy + (locationY - cy - pan.y) / zoom;
    return {
      x: Math.max(2, Math.min(98, Number(((u / stageSize.w) * 100).toFixed(2)))),
      y: Math.max(2, Math.min(98, Number(((v / stageSize.h) * 100).toFixed(2)))),
    };
  }

  function handleStageLayout(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setStageSize({ w: width, h: height });
    }
  }

  function handleTouchStart(event: GestureResponderEvent) {
    const { locationX, locationY } = event.nativeEvent;
    if (mode !== 'navigate') {
      const pt = toBodyPercent(locationX, locationY);
      setActiveStroke({
        id: `ms-${Date.now()}`,
        kind: mode === 'draw_swelling' ? 'swelling' : 'pain',
        side,
        points: [pt],
      });
      return;
    }
    dragRef.current = {
      startX: locationX,
      startY: locationY,
      startAngle: angle,
      startPanX: pan.x,
      startPanY: pan.y,
      moved: false,
    };
  }

  function handleTouchMove(event: GestureResponderEvent) {
    const { locationX, locationY } = event.nativeEvent;
    if (mode !== 'navigate') {
      if (!activeStroke) {
        return;
      }
      const pt = toBodyPercent(locationX, locationY);
      setActiveStroke((prev) => {
        if (!prev) {
          return prev;
        }
        const last = prev.points[prev.points.length - 1];
        if (last && Math.hypot(pt.x - last.x, pt.y - last.y) < 0.8) {
          return prev;
        }
        return { ...prev, points: [...prev.points, pt] };
      });
      return;
    }
    const start = dragRef.current;
    if (!start) {
      return;
    }
    const dx = locationX - start.startX;
    const dy = locationY - start.startY;
    if (!start.moved && Math.max(Math.abs(dx), Math.abs(dy)) > 8) {
      start.moved = true;
    }
    if (start.moved) {
      if (zoom > 1.05) {
        const maxPanX = (stageSize.w * (zoom - 1)) / 2;
        const maxPanY = (stageSize.h * (zoom - 1)) / 2;
        setPan({
          x: Math.max(-maxPanX, Math.min(maxPanX, start.startPanX + dx)),
          y: Math.max(-maxPanY, Math.min(maxPanY, start.startPanY + dy)),
        });
      } else {
        onChangeAngle(((start.startAngle + dx * 0.75) % 360 + 360) % 360);
      }
    }
  }

  function handleTouchEnd(event: GestureResponderEvent) {
    if (mode !== 'navigate') {
      if (activeStroke && activeStroke.points.length > 0) {
        const pts =
          activeStroke.points.length === 1
            ? [
                activeStroke.points[0],
                {
                  x: Math.min(98, activeStroke.points[0].x + 1.2),
                  y: Math.min(98, activeStroke.points[0].y + 1.2),
                },
              ]
            : activeStroke.points;
        onAddStroke({ ...activeStroke, points: pts });
      }
      setActiveStroke(null);
      return;
    }
    const start = dragRef.current;
    dragRef.current = null;
    if (!start || start.moved) {
      return;
    }
    const { locationX, locationY } = event.nativeEvent;
    const pt = toBodyPercent(locationX, locationY);
    onAddPin({
      id: `mp-${Date.now()}-${pins.length}`,
      xPercent: Math.round(pt.x),
      yPercent: Math.round(pt.y),
      side,
    });
  }

  const allStrokes = activeStroke ? [...visibleStrokes, activeStroke] : visibleStrokes;
  const totalMarks = pins.length + strokes.length;

  return (
    <View style={styles.wrapper}>
      <View style={styles.topRow}>
        <View style={styles.row}>
          <Pressable
            onPress={() => onChangeGender('male')}
            style={[styles.pill, gender === 'male' ? styles.activeBlue : null]}
          >
            <Text style={[styles.pillText, gender === 'male' ? styles.textWhite : null]}>
              Male
            </Text>
          </Pressable>
          <Pressable
            onPress={() => onChangeGender('female')}
            style={[styles.pill, gender === 'female' ? styles.activeCoral : null]}
          >
            <Text style={[styles.pillText, gender === 'female' ? styles.textWhite : null]}>
              Female
            </Text>
          </Pressable>
        </View>

        <View style={styles.row}>
          <Pressable
            onPress={() => clampZoom(zoom - 1)}
            disabled={zoom <= 1}
            style={styles.iconPill}
          >
            <MaterialCommunityIcons name="magnify-minus-outline" size={16} color="#0D47A1" />
          </Pressable>
          <Pressable onPress={() => clampZoom(1)} style={[styles.pill, styles.zoomBadge]}>
            <Text style={styles.pillText}>{zoom.toFixed(1)}x</Text>
          </Pressable>
          <Pressable
            onPress={() => clampZoom(zoom + 1)}
            disabled={zoom >= MAX_MOBILE_ZOOM}
            style={styles.iconPill}
          >
            <MaterialCommunityIcons name="magnify-plus-outline" size={16} color="#0D47A1" />
          </Pressable>
        </View>
      </View>

      {/* Mode Switcher: Turn/Tap vs Draw Pain vs Draw Swelling */}
      <View style={styles.row}>
        {(
          [
            { id: 'navigate', label: 'Turn / Tap', color: '#0D47A1', icon: 'cursor-default-click' as const },
            { id: 'draw_pain', label: 'Draw Pain', color: '#F5654A', icon: 'draw' as const },
            { id: 'draw_swelling', label: 'Draw Swelling', color: '#00A8E8', icon: 'circle-double' as const },
          ] as const
        ).map((m) => {
          const active = mode === m.id;
          return (
            <Pressable
              key={m.id}
              onPress={() => setMode(m.id)}
              style={[
                styles.modePill,
                active ? { backgroundColor: m.color, borderColor: m.color } : null,
              ]}
            >
              <MaterialCommunityIcons
                name={m.icon}
                size={14}
                color={active ? '#FFFFFF' : m.color}
              />
              <Text style={[styles.pillText, active ? styles.textWhite : null]}>
                {m.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Interactive Stage */}
      <View
        onLayout={handleStageLayout}
        onStartShouldSetResponder={() => true}
        onResponderGrant={handleTouchStart}
        onResponderMove={handleTouchMove}
        onResponderRelease={handleTouchEnd}
        style={[styles.stage, { height: stageHeight }]}
      >
        <View
          pointerEvents="none"
          style={[
            styles.panLayer,
            { transform: [{ translateX: pan.x }, { translateY: pan.y }] },
          ]}
        >
          <View
            pointerEvents="none"
            style={[styles.zoomLayer, { transform: [{ scale: zoom }] }]}
          >
            <Image
              source={activeFrame.source}
              style={[
                styles.bodyImage,
                activeFrame.flipX ? { transform: [{ scaleX: -1 }] } : null,
              ]}
              resizeMode="contain"
            />
            <Svg
              pointerEvents="none"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              style={StyleSheet.absoluteFill}
            >
              {allStrokes.map((stroke) => {
                const pts = stroke.points.map((p) => `${p.x},${p.y}`).join(' ');
                const color = stroke.kind === 'swelling' ? '#00A8E8' : '#F5654A';
                return (
                  <React.Fragment key={stroke.id}>
                    <Polyline
                      points={pts}
                      fill="none"
                      stroke={color}
                      strokeOpacity={0.28}
                      strokeWidth={Math.max(0.8, 3.6 / zoom)}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <Polyline
                      points={pts}
                      fill="none"
                      stroke={color}
                      strokeOpacity={0.95}
                      strokeWidth={Math.max(0.4, 1.3 / zoom)}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </React.Fragment>
                );
              })}
            </Svg>
            {visiblePins.map((pin) => (
              <View
                key={pin.id}
                pointerEvents="none"
                style={[
                  styles.pinHalo,
                  {
                    left: `${pin.xPercent}%`,
                    top: `${pin.yPercent}%`,
                    transform: [{ scale: 1 / zoom }],
                  },
                ]}
              >
                <View style={styles.pinCore} />
              </View>
            ))}
          </View>
        </View>
        <View pointerEvents="none" style={styles.anglePill}>
          <MaterialCommunityIcons name="rotate-3d-variant" size={13} color="#0D47A1" />
          <Text style={styles.angleText}>
            {side.toUpperCase()} • {Math.round(((angle % 360) + 360) % 360)}° • {zoom.toFixed(1)}x
          </Text>
        </View>
      </View>

      <View style={styles.row}>
        {(['front', 'right', 'back', 'left'] as const).map((dir) => (
          <Pressable
            key={dir}
            onPress={() => onChangeAngle(SIDE_ANGLES[dir])}
            style={[styles.pill, side === dir ? styles.activeCyan : null]}
          >
            <Text style={[styles.pillText, side === dir ? styles.textWhite : null]}>
              {dir.toUpperCase()}
            </Text>
          </Pressable>
        ))}
        <Pressable
          onPress={onUndoMark}
          disabled={totalMarks === 0}
          style={[styles.iconPill, totalMarks === 0 ? styles.disabled : null]}
        >
          <MaterialCommunityIcons name="undo" size={16} color="#0D47A1" />
        </Pressable>
        <Pressable
          onPress={onClearMarks}
          disabled={totalMarks === 0}
          style={[styles.iconPill, totalMarks === 0 ? styles.disabled : null]}
        >
          <MaterialCommunityIcons name="trash-can-outline" size={16} color="#B8321B" />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    alignItems: 'center',
  },
  pill: {
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#C9DDF7',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  iconPill: {
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#C9DDF7',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  modePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#C9DDF7',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  zoomBadge: {
    backgroundColor: '#EEF5FF',
  },
  pillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0D47A1',
  },
  textWhite: {
    color: '#FFFFFF',
  },
  activeBlue: {
    backgroundColor: '#0D47A1',
    borderColor: '#0D47A1',
  },
  activeCoral: {
    backgroundColor: '#F5654A',
    borderColor: '#F5654A',
  },
  activeCyan: {
    backgroundColor: '#00A8E8',
    borderColor: '#00A8E8',
  },
  stage: {
    position: 'relative',
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#C9DDF7',
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  panLayer: {
    width: '100%',
    height: '100%',
  },
  zoomLayer: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bodyImage: {
    width: '100%',
    height: '100%',
  },
  pinHalo: {
    position: 'absolute',
    width: 16,
    height: 16,
    marginLeft: -8,
    marginTop: -8,
    borderRadius: 8,
    backgroundColor: 'rgba(245, 101, 74, 0.22)',
    borderWidth: 1.5,
    borderColor: '#F5654A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinCore: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#F5654A',
  },
  anglePill: {
    position: 'absolute',
    bottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#C9DDF7',
    backgroundColor: 'rgba(244, 249, 255, 0.92)',
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  angleText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0D47A1',
  },
  disabled: {
    opacity: 0.45,
  },
});
