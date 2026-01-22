/**
 * 음력 변환 데이터 (1970-2050년)
 * 각 년도의 음력 1월 1일(설날)의 양력 날짜
 */
export const LUNAR_NEW_YEAR_DATES: { [year: number]: { month: number; day: number } } = {
  1970: { month: 2, day: 6 },
  1971: { month: 1, day: 27 },
  1972: { month: 2, day: 15 },
  1973: { month: 2, day: 3 },
  1974: { month: 1, day: 23 },
  1975: { month: 2, day: 11 },
  1976: { month: 1, day: 31 },
  1977: { month: 2, day: 18 },
  1978: { month: 2, day: 7 },
  1979: { month: 1, day: 28 },
  1980: { month: 2, day: 16 },
  1981: { month: 2, day: 5 },
  1982: { month: 1, day: 25 },
  1983: { month: 2, day: 13 },
  1984: { month: 2, day: 2 },
  1985: { month: 2, day: 20 },
  1986: { month: 2, day: 9 },
  1987: { month: 1, day: 29 },
  1988: { month: 2, day: 17 },
  1989: { month: 2, day: 6 },
  1990: { month: 1, day: 27 },
  1991: { month: 2, day: 15 },
  1992: { month: 2, day: 4 },
  1993: { month: 1, day: 23 },
  1994: { month: 2, day: 10 },
  1995: { month: 1, day: 31 },
  1996: { month: 2, day: 19 },
  1997: { month: 2, day: 7 },
  1998: { month: 1, day: 28 },
  1999: { month: 2, day: 16 },
  2000: { month: 2, day: 5 },
  2001: { month: 1, day: 24 },
  2002: { month: 2, day: 12 },
  2003: { month: 2, day: 1 },
  2004: { month: 1, day: 22 },
  2005: { month: 2, day: 9 },
  2006: { month: 1, day: 29 },
  2007: { month: 2, day: 18 },
  2008: { month: 2, day: 7 },
  2009: { month: 1, day: 26 },
  2010: { month: 2, day: 14 },
  2011: { month: 2, day: 3 },
  2012: { month: 1, day: 23 },
  2013: { month: 2, day: 10 },
  2014: { month: 1, day: 31 },
  2015: { month: 2, day: 19 },
  2016: { month: 2, day: 8 },
  2017: { month: 1, day: 28 },
  2018: { month: 2, day: 16 },
  2019: { month: 2, day: 5 },
  2020: { month: 1, day: 25 },
  2021: { month: 2, day: 12 },
  2022: { month: 2, day: 1 },
  2023: { month: 1, day: 22 },
  2024: { month: 2, day: 10 },
  2025: { month: 1, day: 29 },
};

/**
 * 각 음력 월의 일수 (1970-2050년)
 * 0: 29일, 1: 30일
 */
export const LUNAR_MONTH_DAYS: { [year: number]: number[] } = {
  1975: [1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1], // 평년
  1976: [0, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0], // 윤8월
  // ... (실제로는 모든 년도의 데이터가 필요)
};
