export type BusinessStatus = '영업중' | '영업종료';

const parseTime = (hours: string): [number, number] | null => {
  const match = /^(\d{2}):(\d{2}) - (\d{2}):(\d{2})$/.exec(hours.trim());
  if (!match) return null;

  const [, openHour, openMinute, closeHour, closeMinute] = match;
  const openingTime = [Number(openHour), Number(openMinute)] as const;
  const closingTime = [Number(closeHour), Number(closeMinute)] as const;

  if (
    openingTime[0] > 23 ||
    openingTime[1] > 59 ||
    closingTime[0] > 23 ||
    closingTime[1] > 59
  ) {
    return null;
  }

  return [
    openingTime[0] * 60 + openingTime[1],
    closingTime[0] * 60 + closingTime[1],
  ];
};

export const getBusinessStatus = (
  openingHours: string,
  currentTime: Date = new Date(),
): BusinessStatus => {
  const parsedHours = parseTime(openingHours);
  if (!parsedHours) return '영업종료';

  const [openingTime, closingTime] = parsedHours;
  const currentMinutes = currentTime.getHours() * 60 + currentTime.getMinutes();
  const isOpen =
    openingTime < closingTime
      ? currentMinutes >= openingTime && currentMinutes < closingTime
      : openingTime > closingTime &&
        (currentMinutes >= openingTime || currentMinutes < closingTime);

  return isOpen ? '영업중' : '영업종료';
};
