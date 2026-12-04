import "./App.css";
import MainScreen from "./screens/MainScreen.tsx";
import WorkoutPage from "./screens/WorkoutPage.tsx";
import HistoryPage from "./screens/HistoryPage.tsx";
import Burger from "./components/Burger.tsx";

import { useState } from "react";

type Workout = {
	id: number;
	date: string;
	finished: boolean;
};

type Page = "main" | "workout" | "history";

function App() {
	const [workoutId, setWorkoutId] = useState<number>(
		Number(localStorage.getItem("workoutId")),
	);
	const [page, setPage] = useState<Page>(workoutId ? "workout" : "main");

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
				<Burger
					onHome={() => {
						setPage("main");
					}}
					onHistory={() => {
						setPage("history");
					}}
				/>
				{page === "history" && <HistoryPage />}
				{page === "main" && (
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
								setPage("workout");

								return;
							}
							const response = await fetch("/api/workouts", {
								method: "POST",
							});
							const workout: Workout = await response.json();
							setWorkoutId(workout.id);

							localStorage.setItem("workoutId", String(workout.id));
							setPage("workout");
						}}
					/>
				)}

				{page === "workout" && (
					<WorkoutPage
						workoutId={workoutId}
						onFinish={() => {
							setWorkoutId(0);
							localStorage.removeItem("workoutId");
							setPage("main");
						}}
					/>
				)}
			</div>
		</>
	);
}

export default App;
