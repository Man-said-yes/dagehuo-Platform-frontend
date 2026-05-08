/**
 * 时间处理工具
 * 将ISO格式的时间字符串转换为智能化显示
 */

export function formatEventTime(isoString) {
  if (!isoString) return "";

  const date = new Date(isoString);
  const now = new Date();

  // 获取零点时间戳，方便比较“今天、昨天、前天”
  const getZero = (d) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const zeroNow = getZero(now);
  const zeroDate = getZero(date);

  const diffDays = Math.round((zeroDate - zeroNow) / (1000 * 60 * 60 * 24));

  const hour = String(date.getHours()).padStart(2, "0");
  const minute = String(date.getMinutes()).padStart(2, "0");
  const timeStr = `${hour}:${minute}`;

  // 处理近两天规则
  if (diffDays === 0) return `今天 ${timeStr}`;
  if (diffDays === 1) return `明天 ${timeStr}`;
  if (diffDays === 2) return `后天 ${timeStr}`;
  if (diffDays === -1) return `昨天 ${timeStr}`;
  if (diffDays === -2) return `前天 ${timeStr}`;

  // 其他情况：YYYY-MM-DD HH:mm
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day} ${timeStr}`;
}
