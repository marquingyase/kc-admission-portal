export default function Footer() {
    return (
        <footer className="py-4 mt-auto">
            <p className="text-center text-sm text-gray-500">
                &copy; {new Date().getFullYear()} Online Application Management Platform. All rights reserved.
            </p>
        </footer>
    );
}