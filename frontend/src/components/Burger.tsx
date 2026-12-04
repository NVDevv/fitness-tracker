import { useState } from "react";

type BurgerPropsType = {
	onHome: () => void;
	onHistory: () => void;
};

function Burger(props: BurgerPropsType) {
	const [isOpen, setIsOpen] = useState<boolean>(false);

	return (
		<>
			<button
				onClick={() => {
					setIsOpen(!isOpen);
				}}
			>
				Menu
			</button>
			{isOpen && (
				<div>
					<button
						onClick={() => {
							props.onHome();
							setIsOpen(false);
						}}
					>
						Home
					</button>
					<button
						onClick={() => {
							props.onHistory();
							setIsOpen(false);
						}}
					>
						History
					</button>
				</div>
			)}
		</>
	);
}

export default Burger;
