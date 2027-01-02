import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";

gsap.registerPlugin(Draggable, InertiaPlugin);

export type HorizontalLoopConfig = {
  repeat?: number;
  paused?: boolean;
  speed?: number;
  snap?: number | false;
  paddingRight?: number | string;
  reversed?: boolean;
  draggable?: boolean;
  center?: boolean | Element;
  onChange?: (element: Element, index: number) => void;
};

export type HorizontalLoopTimeline = gsap.core.Timeline & {
  next: (vars?: gsap.TweenVars) => gsap.core.Tween | gsap.core.Timeline;
  previous: (vars?: gsap.TweenVars) => gsap.core.Tween | gsap.core.Timeline;
  toIndex: (index: number, vars?: gsap.TweenVars) => gsap.core.Tween | gsap.core.Timeline;
  current: () => number;
  times: number[];
  closestIndex: (setCurrent?: boolean) => number;
  draggable?: Draggable;
};

/*
  GSAP docs — Helper functions: seamless horizontal loop (draggable + center variant).
*/
export function horizontalLoop(
  items: gsap.TweenTarget,
  config: HorizontalLoopConfig = {},
): HorizontalLoopTimeline {
  let timeline: HorizontalLoopTimeline;
  const elements = gsap.utils.toArray(items) as HTMLElement[];
  gsap.context(() => {
    const onChange = config.onChange;
    let lastIndex = 0;
    const tl = gsap.timeline({
      repeat: config.repeat,
      onUpdate:
        onChange &&
        function (this: gsap.core.Timeline) {
          const i = (tl as HorizontalLoopTimeline).closestIndex();
          if (lastIndex !== i) {
            lastIndex = i;
            onChange(elements[i], i);
          }
        },
      paused: config.paused,
      defaults: { ease: "none" },
      onReverseComplete: () => tl.totalTime(tl.rawTime() + tl.duration() * 100),
    }) as HorizontalLoopTimeline;

    const length = elements.length;
    const startX = elements[0].offsetLeft;
    const times: number[] = [];
    const widths: number[] = [];
    const spaceBefore: number[] = [];
    const xPercents: number[] = [];
    let curIndex = 0;
    let indexIsDirty = false;
    const center = config.center;
    const pixelsPerSecond = (config.speed || 1) * 100;
    const snap =
      config.snap === false ? (v: number) => v : gsap.utils.snap(config.snap || 1);
    let timeOffset = 0;
    const container =
      center === true
        ? elements[0].parentNode
        : gsap.utils.toArray(center as gsap.DOMTarget)[0] || elements[0].parentNode;
    let totalWidth: number;
    const getTotalWidth = () =>
      elements[length - 1].offsetLeft +
      (xPercents[length - 1] / 100) * widths[length - 1] -
      startX +
      spaceBefore[0] +
      elements[length - 1].offsetWidth *
        (gsap.getProperty(elements[length - 1], "scaleX") as number) +
      (parseFloat(String(config.paddingRight)) || 0);

    const populateWidths = () => {
      const c = container as HTMLElement;
      let b1 = c.getBoundingClientRect();
      let b2: DOMRect;
      elements.forEach((el, i) => {
        widths[i] = parseFloat(gsap.getProperty(el, "width", "px") as string);
        xPercents[i] = snap(
          (parseFloat(gsap.getProperty(el, "x", "px") as string) / widths[i]) * 100 +
            (gsap.getProperty(el, "xPercent") as number),
        );
        b2 = el.getBoundingClientRect();
        spaceBefore[i] = b2.left - (i ? b1.right : b1.left);
        b1 = b2;
      });
      gsap.set(elements, { xPercent: (i) => xPercents[i as number] });
      totalWidth = getTotalWidth();
    };

    let timeWrap: (v: number) => number;
    const populateOffsets = () => {
      const c = container as HTMLElement;
      timeOffset = center ? (tl.duration() * (c.offsetWidth / 2)) / totalWidth : 0;
      if (center) {
        times.forEach((t, i) => {
          times[i] = timeWrap(
            (tl.labels[`label${i}`] as number) +
              (tl.duration() * widths[i]) / 2 / totalWidth -
              timeOffset,
          );
        });
      }
    };

    const getClosest = (values: number[], value: number, wrap: number) => {
      let i = values.length;
      let closest = 1e10;
      let index = 0;
      let d: number;
      while (i--) {
        d = Math.abs(values[i] - value);
        if (d > wrap / 2) d = wrap - d;
        if (d < closest) {
          closest = d;
          index = i;
        }
      }
      return index;
    };

    const populateTimeline = () => {
      tl.clear();
      for (let i = 0; i < length; i++) {
        const item = elements[i];
        const curX = (xPercents[i] / 100) * widths[i];
        const distanceToStart = item.offsetLeft + curX - startX + spaceBefore[0];
        const distanceToLoop =
          distanceToStart + widths[i] * (gsap.getProperty(item, "scaleX") as number);
        tl.to(
          item,
          {
            xPercent: snap(((curX - distanceToLoop) / widths[i]) * 100),
            duration: distanceToLoop / pixelsPerSecond,
          },
          0,
        )
          .fromTo(
            item,
            { xPercent: snap(((curX - distanceToLoop + totalWidth) / widths[i]) * 100) },
            {
              xPercent: xPercents[i],
              duration: (curX - distanceToLoop + totalWidth - curX) / pixelsPerSecond,
              immediateRender: false,
            },
            distanceToLoop / pixelsPerSecond,
          )
          .add(`label${i}`, distanceToStart / pixelsPerSecond);
        times[i] = distanceToStart / pixelsPerSecond;
      }
      timeWrap = gsap.utils.wrap(0, tl.duration());
    };

    const refresh = (deep?: boolean) => {
      const progress = tl.progress();
      tl.progress(0, true);
      populateWidths();
      if (deep) populateTimeline();
      populateOffsets();
      if (deep && tl.draggable && tl.paused()) {
        tl.time(times[curIndex], true);
      } else {
        tl.progress(progress, true);
      }
    };

    const onResize = () => refresh(!(tl.draggable && tl.draggable.isDragging));
    let proxy: HTMLDivElement;
    gsap.set(elements, { x: 0 });
    populateWidths();
    populateTimeline();
    populateOffsets();
    window.addEventListener("resize", onResize);

    function toIndex(index: number, vars?: gsap.TweenVars) {
      const v = vars || {};
      if (Math.abs(index - curIndex) > length / 2) {
        index += index > curIndex ? -length : length;
      }
      const newIndex = gsap.utils.wrap(0, length, index);
      let time = times[newIndex];
      if ((time > tl.time()) !== (index > curIndex) && index !== curIndex) {
        time += tl.duration() * (index > curIndex ? 1 : -1);
      }
      if (time < 0 || time > tl.duration()) {
        v.modifiers = { time: timeWrap };
      }
      curIndex = newIndex;
      v.overwrite = true;
      gsap.killTweensOf(proxy);
      return v.duration === 0 ? tl.time(timeWrap(time)) : tl.tweenTo(time, v);
    }

    tl.toIndex = (index, vars) => toIndex(index, vars);
    tl.closestIndex = (setCurrent) => {
      const index = getClosest(times, tl.time(), tl.duration());
      if (setCurrent) {
        curIndex = index;
        indexIsDirty = false;
      }
      return index;
    };
    tl.current = () => (indexIsDirty ? tl.closestIndex(true) : curIndex);
    tl.next = (vars) => toIndex(tl.current() + 1, vars);
    tl.previous = (vars) => toIndex(tl.current() - 1, vars);
    tl.times = times;
    tl.progress(1, true).progress(0, true);

    if (config.reversed) {
      tl.vars.onReverseComplete?.();
      tl.reverse();
    }

    if (config.draggable && typeof Draggable === "function") {
      proxy = document.createElement("div");
      const wrap = gsap.utils.wrap(0, 1);
      let ratio: number;
      let startProgress: number;
      let draggable: Draggable;
      let wasPlaying: boolean;
      let lastSnap: number;
      const align = () =>
        tl.progress(wrap(startProgress + (draggable.startX - draggable.x) * ratio));
      const syncIndex = () => tl.closestIndex(true);

      draggable = Draggable.create(proxy, {
        trigger: (elements[0].parentNode as Element),
        type: "x",
        onPressInit() {
          const x = this.x;
          gsap.killTweensOf(tl);
          wasPlaying = !tl.paused();
          tl.pause();
          startProgress = tl.progress();
          refresh();
          ratio = 1 / totalWidth;
          gsap.set(proxy, { x: startProgress / -ratio });
          const ver = String(InertiaPlugin.version || "0.0").split(".")[1];
          if (+ver < 14) {
            const tracker = InertiaPlugin.getByTarget(proxy) as
              | { _props?: { x?: { v1: number; v2: number } } }
              | undefined;
            const pt = tracker?._props?.x;
            if (pt) {
              pt.v1 = pt.v2 = startProgress / -ratio;
            }
          }
          void x;
        },
        onDrag: align,
        onThrowUpdate: align,
        overshootTolerance: 0,
        inertia: true,
        snap(value: number) {
          const time = -(value * ratio) * tl.duration();
          const wrappedTime = timeWrap(time);
          const snapTime = times[getClosest(times, wrappedTime, tl.duration())];
          let dif = snapTime - wrappedTime;
          if (Math.abs(dif) > tl.duration() / 2) {
            dif += dif < 0 ? tl.duration() : -tl.duration();
          }
          lastSnap = (time + dif) / tl.duration() / -ratio;
          return lastSnap;
        },
        onRelease() {
          syncIndex();
          if (draggable.isThrowing) indexIsDirty = true;
        },
        onThrowComplete: () => {
          syncIndex();
          if (wasPlaying) tl.play();
        },
      })[0];
      tl.draggable = draggable;
    }

    tl.closestIndex(true);
    lastIndex = curIndex;
    onChange?.(elements[curIndex], curIndex);
    timeline = tl;
    return () => window.removeEventListener("resize", onResize);
  });
  return timeline!;
}