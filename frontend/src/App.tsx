import "./App.css";
import MainScreen from "./screens/MainScreen.tsx";
import WorkoutPage from "./screens/WorkoutPage.tsx";
import { useState } from "react";

type Workout = {
	id: number;
	date: string;
	finished: boolean;
};

function App() {
	const [workoutId, setWorkoutId] = useState<number>(
		Number(localStorage.getItem("workoutId")),
	);

	return (
		<>
			<div
				style={{
					display: "flex",
					flexDirection: "column",
					justifyContent: "center",
					alignItems: "center",
					gap: "12px",
				}}
			>
				{!workoutId ? (
					<MainScreen
						onStart={async () => {
							const workoutListResponse = await fetch("/api/workouts");
							const workoutList: Workout[] = await workoutListResponse.json();
							const unfinishedWorkout = workoutList.find(
								(workoutInList) => workoutInList.finished === false,
							);
							if (unfinishedWorkout) {
								setWorkoutId(unfinishedWorkout.id);

								localStorage.setItem("workoutId", String(unfinishedWorkout.id));
								
								return;
							}
							const response = await fetch("/api/workouts", {
								method: "POST",
							});
							const workout: Workout = await response.json();
							setWorkoutId(workout.id);

							localStorage.setItem("workoutId", String(workout.id));
						}}
					/>
				) : (
					<WorkoutPage
						workoutId={workoutId}
						onFinish={() => {
							setWorkoutId(0);
							localStorage.removeItem("workoutId");
						}}
					/>
				)}
			</div>
		</>
	);
}

export default App;
