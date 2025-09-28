import { IInputs, IOutputs } from "./generated/ManifestTypes";

/**
 * Live date/time PCF control
 * - Fills the canvas and centers content
 * - Shows a responsive clock and today's date
 * - Outputs a combined `time | date` string via `sampleProperty`
 */
export class HelloPCF implements ComponentFramework.StandardControl<IInputs, IOutputs> {
	// Host container element appended to the provided root
	private container: HTMLDivElement;
	// Current, formatted date and time strings
	private currentDateString = "";
	private currentTimeString = "";
	// 1-second ticker handle
	private intervalId: number | null = null;
	// Framework callback to signal output changes
	private notifyOutputChanged?: () => void;

    /** Initialize DOM, style to full-canvas, and start the 1s clock */
    public init(
        context: ComponentFramework.Context<IInputs>,
        notifyOutputChanged: () => void,
        state: ComponentFramework.Dictionary,
        container: HTMLDivElement
    ): void {
		this.notifyOutputChanged = notifyOutputChanged;

		// Stretch host container to fill the canvas
		container.style.width = "100%";
		container.style.height = "100%";
		container.style.margin = "0";
		container.style.padding = "0";

		// Create a styled container and child elements for date and time
		this.container = document.createElement("div");
		this.container.style.padding = "24px";
		this.container.style.background = "linear-gradient(135deg, #0F6CBD 0%, #2B88D8 100%)";
		this.container.style.color = "white";
		this.container.style.borderRadius = "12px";
		this.container.style.fontFamily = "Segoe UI, Segoe UI Variable, -apple-system, system-ui, sans-serif";
		this.container.style.boxShadow = "0 8px 24px rgba(0,0,0,0.18)";
		this.container.style.display = "flex";
		this.container.style.flexDirection = "column";
		this.container.style.alignItems = "center";
		this.container.style.justifyContent = "center";
		this.container.style.textAlign = "center";
		this.container.style.gap = "6px";
		this.container.style.width = "100%";
		this.container.style.height = "100%";

		const dateEl = document.createElement("div");
		dateEl.id = "pcf-date";
		dateEl.style.fontSize = "clamp(16px, 3.2vw, 40px)";
		dateEl.style.opacity = "0.92";
		dateEl.style.lineHeight = "1.2";

		const timeEl = document.createElement("div");
		timeEl.id = "pcf-time";
		timeEl.style.fontSize = "clamp(32px, 12vw, 160px)";
		timeEl.style.fontWeight = "700";
		timeEl.style.letterSpacing = "0.8px";
		timeEl.style.lineHeight = "1";

		this.container.appendChild(timeEl);
		this.container.appendChild(dateEl);
		container.appendChild(this.container);

		// Initialize and start a timer that updates every second
		const updateClock = (): void => {
			const now = new Date();
			this.currentDateString = now.toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" });
			this.currentTimeString = now.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", second: "2-digit" });

			const timeNode = this.container.querySelector<HTMLDivElement>("#pcf-time");
			const dateNode = this.container.querySelector<HTMLDivElement>("#pcf-date");
			if (timeNode) timeNode.textContent = this.currentTimeString;
			if (dateNode) dateNode.textContent = this.currentDateString;
			if (this.notifyOutputChanged) {
				this.notifyOutputChanged();
			}
		};

		updateClock();
		this.intervalId = window.setInterval(updateClock, 1000);
    }

    /** Not used: control is driven by its own timer, not inputs */
    public updateView(context: ComponentFramework.Context<IInputs>): void {
		// No input-bound rendering; updates are driven by the timer in init
    }

	/** Return the combined `time | date` string for consumers */
	public getOutputs(): IOutputs {
		return { sampleProperty: `${this.currentTimeString} | ${this.currentDateString}` };
	}

    /** Cleanup resources when the control is removed */
    public destroy(): void {
		if (this.intervalId !== null) {
			clearInterval(this.intervalId);
			this.intervalId = null;
		}
    }
}
