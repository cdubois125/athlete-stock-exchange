export const ATHLETES = [
  { id: "lebron-james", name: "LeBron James", sport: "Basketball", price: 120.5, changePct: 2.3 },
  { id: "serena-williams", name: "Serena Williams", sport: "Tennis", price: 98.1, changePct: -1.1 },
  { id: "lionel-messi", name: "Lionel Messi", sport: "Soccer", price: 143.8, changePct: 4.7 },
  { id: "patrick-mahomes", name: "Patrick Mahomes", sport: "Football", price: 110.2, changePct: 0.9 },
];

export function getAthleteById(id) {
  return ATHLETES.find((a) => a.id === id);
}