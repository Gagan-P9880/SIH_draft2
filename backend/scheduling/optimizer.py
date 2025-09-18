from __future__ import annotations

from dataclasses import dataclass
from typing import List
import random

try:
    from ortools.sat.python import cp_model
except ImportError:
    print("OR-Tools not installed. Install with: pip install ortools")
    cp_model = None


@dataclass
class InputSubject:
	subject_id: int
	faculty_id: int
	hours_per_week: int
	is_lab: bool = False


@dataclass
class InputBatch:
	batch_id: int
	subject_ids: List[int]


@dataclass
class InputClassroom:
	classroom_id: int
	capacity: int


def solve_simple(
	days: List[str],
	times: List[str],
	subjects: List[InputSubject],
	batches: List[InputBatch],
	classrooms: List[InputClassroom],
):
	"""Generate timetable solutions using OR-Tools or fallback to simple random assignment."""
	
	if cp_model is None:
		# Fallback: simple random assignment
		return solve_simple_fallback(days, times, subjects, batches, classrooms)
	
	"""Minimal CP-SAT model to place one slot per subject just as a demo.
	Avoids: same faculty/classroom/batch clash at same (day,time).
	"""
	model = cp_model.CpModel()

	# Decision: for each subject choose (day, time, classroom)
	X = {}
	for s in subjects:
		for d in range(len(days)):
			for t in range(len(times)):
				for c in range(len(classrooms)):
					X[s.subject_id, d, t, c] = model.NewBoolVar(f"x_s{s.subject_id}_d{d}_t{t}_c{c}")

	# Each subject scheduled exactly once (demo)
	for s in subjects:
		model.Add(sum(X[s.subject_id, d, t, c] for d in range(len(days)) for t in range(len(times)) for c in range(len(classrooms))) == 1)

	# No faculty clash at same (day,time)
	for d in range(len(days)):
		for t in range(len(times)):
			for f_id in set(s.faculty_id for s in subjects):
				model.Add(
					sum(
						X[s.subject_id, d, t, c]
						for s in subjects if s.faculty_id == f_id
						for c in range(len(classrooms))
					) <= 1
				)

	# No classroom clash at same (day,time)
	for d in range(len(days)):
		for t in range(len(times)):
			for c in range(len(classrooms)):
				model.Add(sum(X[s.subject_id, d, t, c] for s in subjects) <= 1)

	# No batch clash at same (day,time)
	# Map subject->batches
	subject_to_batches = {s.subject_id: [b.batch_id for b in batches if s.subject_id in b.subject_ids] for s in subjects}
	for d in range(len(days)):
		for t in range(len(times)):
			for b in batches:
				model.Add(
					sum(
						X[s.subject_id, d, t, c]
						for s in subjects if b.batch_id in subject_to_batches[s.subject_id]
						for c in range(len(classrooms))
					) <= 1
				)

	# Balance: minimize total deviation from early times (simple heuristic)
	obj = []
	for s in subjects:
		for d in range(len(days)):
			for t in range(len(times)):
				for c in range(len(classrooms)):
					obj.append(t * X[s.subject_id, d, t, c])
	model.Minimize(sum(obj))

	solver = cp_model.CpSolver()
	solver.parameters.max_time_in_seconds = 2.0
	res = solver.Solve(model)

	if res not in (cp_model.OPTIMAL, cp_model.FEASIBLE):
		return solve_simple_fallback(days, times, subjects, batches, classrooms)

	solutions = []
	# Single solution for now; extend with search for multiple solutions later.
	chosen = []
	for s in subjects:
		for d in range(len(days)):
			for t in range(len(times)):
				for c in range(len(classrooms)):
					if solver.Value(X[s.subject_id, d, t, c]):
						chosen.append((s.subject_id, d, t, c))

	# Build response structure
    for name in ("Option 1",):
		slots = []
		for s_id, d, t, c in chosen:
            # Determine batch for this subject if any batch includes it
            batches_for_subject = [b.batch_id for b in batches if s_id in b.subject_ids]
            batch_id = batches_for_subject[0] if batches_for_subject else None
			slots.append({
				"day": days[d],
				"time": times[t],
				"subject": s_id,
				"classroom": classrooms[c].classroom_id,
				"faculty": next(s.faculty_id for s in subjects if s.subject_id == s_id),
                "batch": batch_id,
			})
		solutions.append({"name": name, "slots": slots})

	return solutions


def solve_simple_fallback(days, times, subjects, batches, classrooms):
	"""Fallback simple random assignment when OR-Tools is not available."""
	solutions = []
	
	# Generate 3 different random solutions
	for option_num in range(1, 4):
		slots = []
		used_slots = set()
		
		for s in subjects:
			# Try to find a valid slot
			attempts = 0
			while attempts < 100:  # Prevent infinite loop
				d = random.randint(0, len(days) - 1)
				t = random.randint(0, len(times) - 1)
				c = random.randint(0, len(classrooms) - 1)
				
                slot_key = (d, t, c)
				if slot_key not in used_slots:
					used_slots.add(slot_key)
                    # Determine batch for this subject if any batch includes it
                    batches_for_subject = [b.batch_id for b in batches if s.subject_id in b.subject_ids]
                    batch_id = random.choice(batches_for_subject) if batches_for_subject else None
					slots.append({
						"day": days[d],
						"time": times[t],
						"subject": s.subject_id,
						"classroom": classrooms[c].classroom_id,
						"faculty": s.faculty_id,
                        "batch": batch_id,
					})
					break
				attempts += 1
		
		solutions.append({"name": f"Option {option_num}", "slots": slots})
	
	return solutions


