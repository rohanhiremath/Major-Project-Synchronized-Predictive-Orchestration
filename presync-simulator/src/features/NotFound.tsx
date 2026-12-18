/**
 * 404 Not Found page
 */

export function NotFound(): React.ReactElement {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center px-4">
      <div className="max-w-md text-center">
        <div className="mb-6">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gray-200 dark:bg-gray-800">
            <span className="text-4xl font-bold text-gray-400 dark:text-gray-600">404</span>
          </div>
        </div>

        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-50 mb-2">
          Page not found
        </h1>

        <p className="text-gray-600 dark:text-gray-400 mb-6">
          The page you're looking for doesn't exist. Let's get you back on track.
        </p>

        <a
          href="/"
          className="inline-block px-6 py-3 bg-predictive-600 text-white rounded-lg font-semibold hover:bg-predictive-700 transition-colors"
        >
          Back to Simulator
        </a>

        <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
          <p className="text-sm text-blue-800 dark:text-blue-200">
            <strong>Simulated model for illustration. Not measured production data.</strong>
          </p>
        </div>
      </div>
    </div>
  )
}
