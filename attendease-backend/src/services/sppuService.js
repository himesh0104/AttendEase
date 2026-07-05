class SPPUService {
  static classesNeededForSafety(present, total) {
    // Need 75% attendance: present / total >= 0.75
    // If not, calculate how many more classes needed.
    if (total === 0) return 0;
    const currentPercent = (present / total) * 100;
    if (currentPercent >= 75) return 0;
    
    // x = additional classes needed
    // (present + x) / (total + x) = 0.75
    // present + x = 0.75 * total + 0.75 * x
    // 0.25 * x = 0.75 * total - present
    // x = 3 * total - 4 * present
    const needed = Math.ceil(3 * total - 4 * present);
    return Math.max(0, needed);
  }

  static classesCanMiss(present, total) {
    if (total === 0) return 0;
    // x = classes can miss
    // present / (total + x) = 0.75
    // present = 0.75 * total + 0.75 * x
    // 0.75 * x = present - 0.75 * total
    // x = (present / 0.75) - total
    // x = (4 * present / 3) - total
    const canMiss = Math.floor((4 * present / 3) - total);
    return Math.max(0, canMiss);
  }
}

module.exports = SPPUService;
