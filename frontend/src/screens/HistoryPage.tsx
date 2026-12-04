import { useEffect, useState } from "react";

type Workout = {
	id: number;
	date: string;
	finished: boolean;
};

type WorkoutSet = {
	id: number;
	exerciseId: number;
	exerciseName: string;
	reps: number;
	weight: number;
};

type WorkoutDetails = {
	id: number;
	date: string;
	finished: boolean;
	sets: WorkoutSet[];
};

function HistoryPage() {
	const [allWorkouts, setAllWorkouts] = useState<Workout[]>([]);
	const [selectedWorkoutId, setSelectedWorkoutId] = useState<number>(0);
	const [selectedWorkout, setSelectedWorkout] = useState<WorkoutDetails | null>(
		null,
	);

	useEffect(() => {
		async function loadWorkouts() {
			const response = await fetch("/api/workouts");
			const data: Workout[] = await response.json();
			setAllWorkouts(data);
		}
		loadWorkouts();
	}, []);

	useEffect(() => {
		if (selectedWorkoutId === 0) {
			return;
		}
		async function loadWorkout() {
			const response = await fetch(`/api/workouts/${selectedWorkoutId}`);
			const data: WorkoutDetails = await response.json();
			setSelectedWorkout(data);
		}
		loadWorkout();
	}, [selectedWorkoutId]);

	const finishedWorkouts = allWorkouts.filter((workout) => {
		return workout.finished;
	});

	const today = new Date();
	const lastDay = new Date(
		today.getFullYear(),
		today.getMonth() + 1,
		0,
	).getDate();

	const daysInMonth = Array.from({ length: lastDay }, (_, index) => {
		return index + 1;
	});

	return (
		<>
			<h1>History</h1>
			<div
				style={{
					display: "grid",
					gridTemplateColumns: "repeat(7, 40px)",
					gap: "4px",
				}}
			>
				{daysInMonth.map((day) => {
					const dateText =
						today.getFullYear() +
						"-" +
						String(today.getMonth() + 1).padStart(2, "0") +
						"-" +
						String(day).padStart(2, "0");
					const workoutOfDay = finishedWorkouts.find((finishedWorkout) => {
						return finishedWorkout.date === dateText;
					});
					return (
						<div
							onClick={() => {
								if (workoutOfDay !== undefined) {
									setSelectedWorkoutId(workoutOfDay.id);
								}
							}}
							key={day}
							style={{
								backgroundColor: workoutOfDay !== undefined ? "green" : "white",
								color: "black",
							}}
						>
							{day}
						</div>
					);
				})}
			</div>
			{selectedWorkoutId !== 0 && (
				<div>
					{selectedWorkout !== null && (
						<>
							<p>{selectedWorkout.date}</p>
							<ul>
								{selectedWorkout.sets.map((workoutSet) => {
									return (
										<li key={workoutSet.id}>
											{workoutSet.exerciseName} for {workoutSet.reps} reps with{" "}
											{workoutSet.weight}kg.
										</li>
									);
								})}
							</ul>
						</>
					)}

					<button
						onClick={() => {
							setSelectedWorkoutId(0);
							setSelectedWorkout(null);
						}}
					>
						Close
					</button>
				</div>
			)}
		</>
	);
}

export default HistoryPage;
