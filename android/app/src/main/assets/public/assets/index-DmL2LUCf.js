// \0rolldown/runtime.js
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJSMin = (cb, mod) => () => (mod || (cb((mod = { exports: {} }).exports, mod, mod.exports), cb = null), mod.exports);
var __copyProps = (to, from, except, desc) => {
	if (from && typeof from === "object" || typeof from === "function") {
		for (let key of __getOwnPropNames(from)) if (!__hasOwnProp.call(to, key) && key !== except) {
			desc = __getOwnPropDesc(from, key);
			__defProp(to, key, {
				get: desc && desc.get && !desc.configurable ? desc.get : () => from[key],
				enumerable: !desc || desc.enumerable
			});
		}
	}
	return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
	value: mod,
	enumerable: true
}) : target, mod));
// \0vite/modulepreload-polyfill.js
(function polyfill() {
	const relList = document.createElement("link").relList;
	if (relList && relList.supports && relList.supports("modulepreload")) return;
	for (const link of document.querySelectorAll("link[rel=\"modulepreload\"]")) processPreload(link);
	new MutationObserver((mutations) => {
		for (const mutation of mutations) {
			if (mutation.type !== "childList") continue;
			for (const node of mutation.addedNodes) if (node.tagName === "LINK" && node.rel === "modulepreload") processPreload(node);
		}
	}).observe(document, {
		childList: true,
		subtree: true
	});
	function getFetchOpts(link) {
		const fetchOpts = {};
		if (link.integrity) fetchOpts.integrity = link.integrity;
		if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
		if (link.crossOrigin === "use-credentials") fetchOpts.credentials = "include";
		else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
		else fetchOpts.credentials = "same-origin";
		return fetchOpts;
	}
	function processPreload(link) {
		if (link.ep) return;
		link.ep = true;
		const fetchOpts = getFetchOpts(link);
		fetch(link.href, fetchOpts).catch(() => {});
	}
})();
// node_modules/scheduler/cjs/scheduler.production.js
/**
* @license React
* scheduler.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_scheduler_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	function push(heap, node) {
		var index = heap.length;
		heap.push(node);
		a: for (; 0 < index;) {
			var parentIndex = index - 1 >>> 1, parent = heap[parentIndex];
			if (0 < compare(parent, node)) heap[parentIndex] = node, heap[index] = parent, index = parentIndex;
			else break a;
		}
	}
	function peek(heap) {
		return 0 === heap.length ? null : heap[0];
	}
	function pop(heap) {
		if (0 === heap.length) return null;
		var first = heap[0], last = heap.pop();
		if (last !== first) {
			heap[0] = last;
			a: for (var index = 0, length = heap.length, halfLength = length >>> 1; index < halfLength;) {
				var leftIndex = 2 * (index + 1) - 1, left = heap[leftIndex], rightIndex = leftIndex + 1, right = heap[rightIndex];
				if (0 > compare(left, last)) rightIndex < length && 0 > compare(right, left) ? (heap[index] = right, heap[rightIndex] = last, index = rightIndex) : (heap[index] = left, heap[leftIndex] = last, index = leftIndex);
				else if (rightIndex < length && 0 > compare(right, last)) heap[index] = right, heap[rightIndex] = last, index = rightIndex;
				else break a;
			}
		}
		return first;
	}
	function compare(a, b) {
		var diff = a.sortIndex - b.sortIndex;
		return 0 !== diff ? diff : a.id - b.id;
	}
	exports.unstable_now = void 0;
	if ("object" === typeof performance && "function" === typeof performance.now) {
		var localPerformance = performance;
		exports.unstable_now = function() {
			return localPerformance.now();
		};
	} else {
		var localDate = Date, initialTime = localDate.now();
		exports.unstable_now = function() {
			return localDate.now() - initialTime;
		};
	}
	var taskQueue = [], timerQueue = [], taskIdCounter = 1, currentTask = null, currentPriorityLevel = 3, isPerformingWork = !1, isHostCallbackScheduled = !1, isHostTimeoutScheduled = !1, needsPaint = !1, localSetTimeout = "function" === typeof setTimeout ? setTimeout : null, localClearTimeout = "function" === typeof clearTimeout ? clearTimeout : null, localSetImmediate = "undefined" !== typeof setImmediate ? setImmediate : null;
	function advanceTimers(currentTime) {
		for (var timer = peek(timerQueue); null !== timer;) {
			if (null === timer.callback) pop(timerQueue);
			else if (timer.startTime <= currentTime) pop(timerQueue), timer.sortIndex = timer.expirationTime, push(taskQueue, timer);
			else break;
			timer = peek(timerQueue);
		}
	}
	function handleTimeout(currentTime) {
		isHostTimeoutScheduled = !1;
		advanceTimers(currentTime);
		if (!isHostCallbackScheduled) if (null !== peek(taskQueue)) isHostCallbackScheduled = !0, isMessageLoopRunning || (isMessageLoopRunning = !0, schedulePerformWorkUntilDeadline());
		else {
			var firstTimer = peek(timerQueue);
			null !== firstTimer && requestHostTimeout(handleTimeout, firstTimer.startTime - currentTime);
		}
	}
	var isMessageLoopRunning = !1, taskTimeoutID = -1, frameInterval = 5, startTime = -1;
	function shouldYieldToHost() {
		return needsPaint ? !0 : exports.unstable_now() - startTime < frameInterval ? !1 : !0;
	}
	function performWorkUntilDeadline() {
		needsPaint = !1;
		if (isMessageLoopRunning) {
			var currentTime = exports.unstable_now();
			startTime = currentTime;
			var hasMoreWork = !0;
			try {
				a: {
					isHostCallbackScheduled = !1;
					isHostTimeoutScheduled && (isHostTimeoutScheduled = !1, localClearTimeout(taskTimeoutID), taskTimeoutID = -1);
					isPerformingWork = !0;
					var previousPriorityLevel = currentPriorityLevel;
					try {
						b: {
							advanceTimers(currentTime);
							for (currentTask = peek(taskQueue); null !== currentTask && !(currentTask.expirationTime > currentTime && shouldYieldToHost());) {
								var callback = currentTask.callback;
								if ("function" === typeof callback) {
									currentTask.callback = null;
									currentPriorityLevel = currentTask.priorityLevel;
									var continuationCallback = callback(currentTask.expirationTime <= currentTime);
									currentTime = exports.unstable_now();
									if ("function" === typeof continuationCallback) {
										currentTask.callback = continuationCallback;
										advanceTimers(currentTime);
										hasMoreWork = !0;
										break b;
									}
									currentTask === peek(taskQueue) && pop(taskQueue);
									advanceTimers(currentTime);
								} else pop(taskQueue);
								currentTask = peek(taskQueue);
							}
							if (null !== currentTask) hasMoreWork = !0;
							else {
								var firstTimer = peek(timerQueue);
								null !== firstTimer && requestHostTimeout(handleTimeout, firstTimer.startTime - currentTime);
								hasMoreWork = !1;
							}
						}
						break a;
					} finally {
						currentTask = null, currentPriorityLevel = previousPriorityLevel, isPerformingWork = !1;
					}
					hasMoreWork = void 0;
				}
			} finally {
				hasMoreWork ? schedulePerformWorkUntilDeadline() : isMessageLoopRunning = !1;
			}
		}
	}
	var schedulePerformWorkUntilDeadline;
	if ("function" === typeof localSetImmediate) schedulePerformWorkUntilDeadline = function() {
		localSetImmediate(performWorkUntilDeadline);
	};
	else if ("undefined" !== typeof MessageChannel) {
		var channel = new MessageChannel(), port = channel.port2;
		channel.port1.onmessage = performWorkUntilDeadline;
		schedulePerformWorkUntilDeadline = function() {
			port.postMessage(null);
		};
	} else schedulePerformWorkUntilDeadline = function() {
		localSetTimeout(performWorkUntilDeadline, 0);
	};
	function requestHostTimeout(callback, ms) {
		taskTimeoutID = localSetTimeout(function() {
			callback(exports.unstable_now());
		}, ms);
	}
	exports.unstable_IdlePriority = 5;
	exports.unstable_ImmediatePriority = 1;
	exports.unstable_LowPriority = 4;
	exports.unstable_NormalPriority = 3;
	exports.unstable_Profiling = null;
	exports.unstable_UserBlockingPriority = 2;
	exports.unstable_cancelCallback = function(task) {
		task.callback = null;
	};
	exports.unstable_forceFrameRate = function(fps) {
		0 > fps || 125 < fps ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : frameInterval = 0 < fps ? Math.floor(1e3 / fps) : 5;
	};
	exports.unstable_getCurrentPriorityLevel = function() {
		return currentPriorityLevel;
	};
	exports.unstable_next = function(eventHandler) {
		switch (currentPriorityLevel) {
			case 1:
			case 2:
			case 3:
				var priorityLevel = 3;
				break;
			default: priorityLevel = currentPriorityLevel;
		}
		var previousPriorityLevel = currentPriorityLevel;
		currentPriorityLevel = priorityLevel;
		try {
			return eventHandler();
		} finally {
			currentPriorityLevel = previousPriorityLevel;
		}
	};
	exports.unstable_requestPaint = function() {
		needsPaint = !0;
	};
	exports.unstable_runWithPriority = function(priorityLevel, eventHandler) {
		switch (priorityLevel) {
			case 1:
			case 2:
			case 3:
			case 4:
			case 5: break;
			default: priorityLevel = 3;
		}
		var previousPriorityLevel = currentPriorityLevel;
		currentPriorityLevel = priorityLevel;
		try {
			return eventHandler();
		} finally {
			currentPriorityLevel = previousPriorityLevel;
		}
	};
	exports.unstable_scheduleCallback = function(priorityLevel, callback, options) {
		var currentTime = exports.unstable_now();
		"object" === typeof options && null !== options ? (options = options.delay, options = "number" === typeof options && 0 < options ? currentTime + options : currentTime) : options = currentTime;
		switch (priorityLevel) {
			case 1:
				var timeout = -1;
				break;
			case 2:
				timeout = 250;
				break;
			case 5:
				timeout = 0x3fffffff;
				break;
			case 4:
				timeout = 1e4;
				break;
			default: timeout = 5e3;
		}
		timeout = options + timeout;
		priorityLevel = {
			id: taskIdCounter++,
			callback,
			priorityLevel,
			startTime: options,
			expirationTime: timeout,
			sortIndex: -1
		};
		options > currentTime ? (priorityLevel.sortIndex = options, push(timerQueue, priorityLevel), null === peek(taskQueue) && priorityLevel === peek(timerQueue) && (isHostTimeoutScheduled ? (localClearTimeout(taskTimeoutID), taskTimeoutID = -1) : isHostTimeoutScheduled = !0, requestHostTimeout(handleTimeout, options - currentTime))) : (priorityLevel.sortIndex = timeout, push(taskQueue, priorityLevel), isHostCallbackScheduled || isPerformingWork || (isHostCallbackScheduled = !0, isMessageLoopRunning || (isMessageLoopRunning = !0, schedulePerformWorkUntilDeadline())));
		return priorityLevel;
	};
	exports.unstable_shouldYield = shouldYieldToHost;
	exports.unstable_wrapCallback = function(callback) {
		var parentPriorityLevel = currentPriorityLevel;
		return function() {
			var previousPriorityLevel = currentPriorityLevel;
			currentPriorityLevel = parentPriorityLevel;
			try {
				return callback.apply(this, arguments);
			} finally {
				currentPriorityLevel = previousPriorityLevel;
			}
		};
	};
}));
// node_modules/scheduler/index.js
var require_scheduler = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = require_scheduler_production();
}));
// node_modules/react/cjs/react.production.js
/**
* @license React
* react.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element"), REACT_PORTAL_TYPE = Symbol.for("react.portal"), REACT_FRAGMENT_TYPE = Symbol.for("react.fragment"), REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode"), REACT_PROFILER_TYPE = Symbol.for("react.profiler"), REACT_CONSUMER_TYPE = Symbol.for("react.consumer"), REACT_CONTEXT_TYPE = Symbol.for("react.context"), REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref"), REACT_SUSPENSE_TYPE = Symbol.for("react.suspense"), REACT_MEMO_TYPE = Symbol.for("react.memo"), REACT_LAZY_TYPE = Symbol.for("react.lazy"), REACT_ACTIVITY_TYPE = Symbol.for("react.activity"), REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition"), MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
	function getIteratorFn(maybeIterable) {
		if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
		maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
		return "function" === typeof maybeIterable ? maybeIterable : null;
	}
	var ReactNoopUpdateQueue = {
		isMounted: function() {
			return !1;
		},
		enqueueForceUpdate: function() {},
		enqueueReplaceState: function() {},
		enqueueSetState: function() {}
	}, assign = Object.assign, emptyObject = {};
	function Component(props, context, updater) {
		this.props = props;
		this.context = context;
		this.refs = emptyObject;
		this.updater = updater || ReactNoopUpdateQueue;
	}
	Component.prototype.isReactComponent = {};
	Component.prototype.setState = function(partialState, callback) {
		if ("object" !== typeof partialState && "function" !== typeof partialState && null != partialState) throw Error("takes an object of state variables to update or a function which returns an object of state variables.");
		this.updater.enqueueSetState(this, partialState, callback, "setState");
	};
	Component.prototype.forceUpdate = function(callback) {
		this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
	};
	function ComponentDummy() {}
	ComponentDummy.prototype = Component.prototype;
	function PureComponent(props, context, updater) {
		this.props = props;
		this.context = context;
		this.refs = emptyObject;
		this.updater = updater || ReactNoopUpdateQueue;
	}
	var pureComponentPrototype = PureComponent.prototype = new ComponentDummy();
	pureComponentPrototype.constructor = PureComponent;
	assign(pureComponentPrototype, Component.prototype);
	pureComponentPrototype.isPureReactComponent = !0;
	var isArrayImpl = Array.isArray;
	function noop() {}
	var ReactSharedInternals = {
		H: null,
		A: null,
		T: null,
		S: null
	}, hasOwnProperty = Object.prototype.hasOwnProperty;
	function ReactElement(type, key, props) {
		var refProp = props.ref;
		return {
			$$typeof: REACT_ELEMENT_TYPE,
			type,
			key,
			ref: void 0 !== refProp ? refProp : null,
			props
		};
	}
	function cloneAndReplaceKey(oldElement, newKey) {
		return ReactElement(oldElement.type, newKey, oldElement.props);
	}
	function isValidElement(object) {
		return "object" === typeof object && null !== object && object.$$typeof === REACT_ELEMENT_TYPE;
	}
	function escape(key) {
		var escaperLookup = {
			"=": "=0",
			":": "=2"
		};
		return "$" + key.replace(/[=:]/g, function(match) {
			return escaperLookup[match];
		});
	}
	var userProvidedKeyEscapeRegex = /\/+/g;
	function getElementKey(element, index) {
		return "object" === typeof element && null !== element && null != element.key ? escape("" + element.key) : index.toString(36);
	}
	function resolveThenable(thenable) {
		switch (thenable.status) {
			case "fulfilled": return thenable.value;
			case "rejected": throw thenable.reason;
			default: switch ("string" === typeof thenable.status ? thenable.then(noop, noop) : (thenable.status = "pending", thenable.then(function(fulfilledValue) {
				"pending" === thenable.status && (thenable.status = "fulfilled", thenable.value = fulfilledValue);
			}, function(error) {
				"pending" === thenable.status && (thenable.status = "rejected", thenable.reason = error);
			})), thenable.status) {
				case "fulfilled": return thenable.value;
				case "rejected": throw thenable.reason;
			}
		}
		throw thenable;
	}
	function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
		var type = typeof children;
		if ("undefined" === type || "boolean" === type) children = null;
		var invokeCallback = !1;
		if (null === children) invokeCallback = !0;
		else switch (type) {
			case "bigint":
			case "string":
			case "number":
				invokeCallback = !0;
				break;
			case "object": switch (children.$$typeof) {
				case REACT_ELEMENT_TYPE:
				case REACT_PORTAL_TYPE:
					invokeCallback = !0;
					break;
				case REACT_LAZY_TYPE: return invokeCallback = children._init, mapIntoArray(invokeCallback(children._payload), array, escapedPrefix, nameSoFar, callback);
			}
		}
		if (invokeCallback) return callback = callback(children), invokeCallback = "" === nameSoFar ? "." + getElementKey(children, 0) : nameSoFar, isArrayImpl(callback) ? (escapedPrefix = "", null != invokeCallback && (escapedPrefix = invokeCallback.replace(userProvidedKeyEscapeRegex, "$&/") + "/"), mapIntoArray(callback, array, escapedPrefix, "", function(c) {
			return c;
		})) : null != callback && (isValidElement(callback) && (callback = cloneAndReplaceKey(callback, escapedPrefix + (null == callback.key || children && children.key === callback.key ? "" : ("" + callback.key).replace(userProvidedKeyEscapeRegex, "$&/") + "/") + invokeCallback)), array.push(callback)), 1;
		invokeCallback = 0;
		var nextNamePrefix = "" === nameSoFar ? "." : nameSoFar + ":";
		if (isArrayImpl(children)) for (var i = 0; i < children.length; i++) nameSoFar = children[i], type = nextNamePrefix + getElementKey(nameSoFar, i), invokeCallback += mapIntoArray(nameSoFar, array, escapedPrefix, type, callback);
		else if (i = getIteratorFn(children), "function" === typeof i) for (children = i.call(children), i = 0; !(nameSoFar = children.next()).done;) nameSoFar = nameSoFar.value, type = nextNamePrefix + getElementKey(nameSoFar, i++), invokeCallback += mapIntoArray(nameSoFar, array, escapedPrefix, type, callback);
		else if ("object" === type) {
			if ("function" === typeof children.then) return mapIntoArray(resolveThenable(children), array, escapedPrefix, nameSoFar, callback);
			array = String(children);
			throw Error("Objects are not valid as a React child (found: " + ("[object Object]" === array ? "object with keys {" + Object.keys(children).join(", ") + "}" : array) + "). If you meant to render a collection of children, use an array instead.");
		}
		return invokeCallback;
	}
	function mapChildren(children, func, context) {
		if (null == children) return children;
		var result = [], count = 0;
		mapIntoArray(children, result, "", "", function(child) {
			return func.call(context, child, count++);
		});
		return result;
	}
	function lazyInitializer(payload) {
		if (-1 === payload._status) {
			var thenable = (0, payload._result)();
			thenable.then(function(moduleObject) {
				if (0 === payload._status || -1 === payload._status) payload._status = 1, payload._result = moduleObject, void 0 === thenable.status && (thenable.status = "fulfilled", thenable.value = moduleObject);
			}, function(error) {
				if (0 === payload._status || -1 === payload._status) payload._status = 2, payload._result = error, void 0 === thenable.status && (thenable.status = "rejected", thenable.reason = error);
			});
			-1 === payload._status && (payload._status = 0, payload._result = thenable);
		}
		if (1 === payload._status) return payload._result.default;
		throw payload._result;
	}
	var reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
		if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
			var event = new window.ErrorEvent("error", {
				bubbles: !0,
				cancelable: !0,
				message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
				error
			});
			if (!window.dispatchEvent(event)) return;
		} else if ("object" === typeof process && "function" === typeof process.emit) {
			process.emit("uncaughtException", error);
			return;
		}
		console.error(error);
	};
	function startTransition(scope) {
		var prevTransition = ReactSharedInternals.T, currentTransition = {};
		currentTransition.types = null !== prevTransition ? prevTransition.types : null;
		ReactSharedInternals.T = currentTransition;
		try {
			var returnValue = scope(), onStartTransitionFinish = ReactSharedInternals.S;
			null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
			"object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && returnValue.then(noop, reportGlobalError);
		} catch (error) {
			reportGlobalError(error);
		} finally {
			null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
		}
	}
	function addTransitionType(type) {
		var transition = ReactSharedInternals.T;
		if (null !== transition) {
			var transitionTypes = transition.types;
			null === transitionTypes ? transition.types = [type] : -1 === transitionTypes.indexOf(type) && transitionTypes.push(type);
		} else startTransition(addTransitionType.bind(null, type));
	}
	var Children = {
		map: mapChildren,
		forEach: function(children, forEachFunc, forEachContext) {
			mapChildren(children, function() {
				forEachFunc.apply(this, arguments);
			}, forEachContext);
		},
		count: function(children) {
			var n = 0;
			mapChildren(children, function() {
				n++;
			});
			return n;
		},
		toArray: function(children) {
			return mapChildren(children, function(child) {
				return child;
			}) || [];
		},
		only: function(children) {
			if (!isValidElement(children)) throw Error("React.Children.only expected to receive a single React element child.");
			return children;
		}
	};
	exports.Activity = REACT_ACTIVITY_TYPE;
	exports.Children = Children;
	exports.Component = Component;
	exports.Fragment = REACT_FRAGMENT_TYPE;
	exports.Profiler = REACT_PROFILER_TYPE;
	exports.PureComponent = PureComponent;
	exports.StrictMode = REACT_STRICT_MODE_TYPE;
	exports.Suspense = REACT_SUSPENSE_TYPE;
	exports.ViewTransition = REACT_VIEW_TRANSITION_TYPE;
	exports.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = ReactSharedInternals;
	exports.__COMPILER_RUNTIME = {
		__proto__: null,
		c: function(size) {
			return ReactSharedInternals.H.useMemoCache(size);
		}
	};
	exports.addTransitionType = addTransitionType;
	exports.cache = function(fn) {
		return function() {
			return fn.apply(null, arguments);
		};
	};
	exports.cacheSignal = function() {
		return null;
	};
	exports.cloneElement = function(element, config, children) {
		if (null === element || void 0 === element) throw Error("The argument must be a React element, but you passed " + element + ".");
		var props = assign({}, element.props), key = element.key;
		if (null != config) for (propName in void 0 !== config.key && (key = "" + config.key), config) !hasOwnProperty.call(config, propName) || "key" === propName || "__self" === propName || "__source" === propName || "ref" === propName && void 0 === config.ref || (props[propName] = config[propName]);
		var propName = arguments.length - 2;
		if (1 === propName) props.children = children;
		else if (1 < propName) {
			for (var childArray = Array(propName), i = 0; i < propName; i++) childArray[i] = arguments[i + 2];
			props.children = childArray;
		}
		return ReactElement(element.type, key, props);
	};
	exports.createContext = function(defaultValue) {
		defaultValue = {
			$$typeof: REACT_CONTEXT_TYPE,
			_currentValue: defaultValue,
			_currentValue2: defaultValue,
			_threadCount: 0,
			Provider: null,
			Consumer: null
		};
		defaultValue.Provider = defaultValue;
		defaultValue.Consumer = {
			$$typeof: REACT_CONSUMER_TYPE,
			_context: defaultValue
		};
		return defaultValue;
	};
	exports.createElement = function(type, config, children) {
		var propName, props = {}, key = null;
		if (null != config) for (propName in void 0 !== config.key && (key = "" + config.key), config) hasOwnProperty.call(config, propName) && "key" !== propName && "__self" !== propName && "__source" !== propName && (props[propName] = config[propName]);
		var childrenLength = arguments.length - 2;
		if (1 === childrenLength) props.children = children;
		else if (1 < childrenLength) {
			for (var childArray = Array(childrenLength), i = 0; i < childrenLength; i++) childArray[i] = arguments[i + 2];
			props.children = childArray;
		}
		if (type && type.defaultProps) for (propName in childrenLength = type.defaultProps, childrenLength) void 0 === props[propName] && (props[propName] = childrenLength[propName]);
		return ReactElement(type, key, props);
	};
	exports.createRef = function() {
		return { current: null };
	};
	exports.forwardRef = function(render) {
		return {
			$$typeof: REACT_FORWARD_REF_TYPE,
			render
		};
	};
	exports.isValidElement = isValidElement;
	exports.lazy = function(ctor) {
		return {
			$$typeof: REACT_LAZY_TYPE,
			_payload: {
				_status: -1,
				_result: ctor
			},
			_init: lazyInitializer
		};
	};
	exports.memo = function(type, compare) {
		return {
			$$typeof: REACT_MEMO_TYPE,
			type,
			compare: void 0 === compare ? null : compare
		};
	};
	exports.startTransition = startTransition;
	exports.unstable_useCacheRefresh = function() {
		return ReactSharedInternals.H.useCacheRefresh();
	};
	exports.use = function(usable) {
		return ReactSharedInternals.H.use(usable);
	};
	exports.useActionState = function(action, initialState, permalink) {
		return ReactSharedInternals.H.useActionState(action, initialState, permalink);
	};
	exports.useCallback = function(callback, deps) {
		return ReactSharedInternals.H.useCallback(callback, deps);
	};
	exports.useContext = function(Context) {
		return ReactSharedInternals.H.useContext(Context);
	};
	exports.useDebugValue = function() {};
	exports.useDeferredValue = function(value, initialValue) {
		return ReactSharedInternals.H.useDeferredValue(value, initialValue);
	};
	exports.useEffect = function(create, deps) {
		return ReactSharedInternals.H.useEffect(create, deps);
	};
	exports.useEffectEvent = function(callback) {
		return ReactSharedInternals.H.useEffectEvent(callback);
	};
	exports.useId = function() {
		return ReactSharedInternals.H.useId();
	};
	exports.useImperativeHandle = function(ref, create, deps) {
		return ReactSharedInternals.H.useImperativeHandle(ref, create, deps);
	};
	exports.useInsertionEffect = function(create, deps) {
		return ReactSharedInternals.H.useInsertionEffect(create, deps);
	};
	exports.useLayoutEffect = function(create, deps) {
		return ReactSharedInternals.H.useLayoutEffect(create, deps);
	};
	exports.useMemo = function(create, deps) {
		return ReactSharedInternals.H.useMemo(create, deps);
	};
	exports.useOptimistic = function(passthrough, reducer) {
		return ReactSharedInternals.H.useOptimistic(passthrough, reducer);
	};
	exports.useReducer = function(reducer, initialArg, init) {
		return ReactSharedInternals.H.useReducer(reducer, initialArg, init);
	};
	exports.useRef = function(initialValue) {
		return ReactSharedInternals.H.useRef(initialValue);
	};
	exports.useState = function(initialState) {
		return ReactSharedInternals.H.useState(initialState);
	};
	exports.useSyncExternalStore = function(subscribe, getSnapshot, getServerSnapshot) {
		return ReactSharedInternals.H.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
	};
	exports.useTransition = function() {
		return ReactSharedInternals.H.useTransition();
	};
	exports.version = "19.3.1";
}));
// node_modules/react/index.js
var require_react = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = require_react_production();
}));
// node_modules/react-dom/cjs/react-dom.production.js
/**
* @license React
* react-dom.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_dom_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	var React = require_react();
	function formatProdErrorMessage(code) {
		var url = "https://react.dev/errors/" + code;
		if (1 < arguments.length) {
			url += "?args[]=" + encodeURIComponent(arguments[1]);
			for (var i = 2; i < arguments.length; i++) url += "&args[]=" + encodeURIComponent(arguments[i]);
		}
		return "Minified React error #" + code + "; visit " + url + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
	}
	function noop() {}
	var Internals = {
		d: {
			f: noop,
			r: function() {
				throw Error(formatProdErrorMessage(522));
			},
			D: noop,
			C: noop,
			L: noop,
			m: noop,
			X: noop,
			S: noop,
			M: noop
		},
		p: 0,
		findDOMNode: null
	}, REACT_PORTAL_TYPE = Symbol.for("react.portal"), REACT_RECOVERABLE_TYPE = Symbol.for("react.recoverable"), REACT_OPTIMISTIC_KEY = Symbol.for("react.optimistic_key");
	function createPortal$1(children, containerInfo, implementation) {
		var key = 3 < arguments.length && void 0 !== arguments[3] ? arguments[3] : null;
		return {
			$$typeof: REACT_PORTAL_TYPE,
			key: null == key ? null : key === REACT_OPTIMISTIC_KEY ? REACT_OPTIMISTIC_KEY : "" + key,
			children,
			containerInfo,
			implementation
		};
	}
	var ReactSharedInternals = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
	function getCrossOriginStringAs(as, input) {
		if ("font" === as) return "";
		if ("string" === typeof input) return "use-credentials" === input ? input : "";
	}
	exports.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = Internals;
	exports.browser = function(reason) {
		return {
			$$typeof: REACT_RECOVERABLE_TYPE,
			_reason: reason
		};
	};
	exports.createPortal = function(children, container) {
		var key = 2 < arguments.length && void 0 !== arguments[2] ? arguments[2] : null;
		if (!container || 1 !== container.nodeType && 9 !== container.nodeType && 11 !== container.nodeType) throw Error(formatProdErrorMessage(299));
		return createPortal$1(children, container, null, key);
	};
	exports.flushSync = function(fn) {
		var previousTransition = ReactSharedInternals.T, previousUpdatePriority = Internals.p;
		try {
			if (ReactSharedInternals.T = null, Internals.p = 2, fn) return fn();
		} finally {
			ReactSharedInternals.T = previousTransition, Internals.p = previousUpdatePriority, Internals.d.f();
		}
	};
	exports.preconnect = function(href, options) {
		"string" === typeof href && (options ? (options = options.crossOrigin, options = "string" === typeof options ? "use-credentials" === options ? options : "" : void 0) : options = null, Internals.d.C(href, options));
	};
	exports.prefetchDNS = function(href) {
		"string" === typeof href && Internals.d.D(href);
	};
	exports.preinit = function(href, options) {
		if ("string" === typeof href && options && "string" === typeof options.as) {
			var as = options.as, crossOrigin = getCrossOriginStringAs(as, options.crossOrigin), integrity = "string" === typeof options.integrity ? options.integrity : void 0, fetchPriority = "string" === typeof options.fetchPriority ? options.fetchPriority : void 0;
			"style" === as ? Internals.d.S(href, "string" === typeof options.precedence ? options.precedence : void 0, {
				crossOrigin,
				integrity,
				fetchPriority
			}) : "script" === as && Internals.d.X(href, {
				crossOrigin,
				integrity,
				fetchPriority,
				nonce: "string" === typeof options.nonce ? options.nonce : void 0
			});
		}
	};
	exports.preinitModule = function(href, options) {
		if ("string" === typeof href) if ("object" === typeof options && null !== options) {
			if (null == options.as || "script" === options.as) {
				var crossOrigin = getCrossOriginStringAs(options.as, options.crossOrigin);
				Internals.d.M(href, {
					crossOrigin,
					integrity: "string" === typeof options.integrity ? options.integrity : void 0,
					nonce: "string" === typeof options.nonce ? options.nonce : void 0,
					fetchPriority: "string" === typeof options.fetchPriority ? options.fetchPriority : void 0
				});
			}
		} else options ?? Internals.d.M(href);
	};
	exports.preload = function(href, options) {
		if ("string" === typeof href && "object" === typeof options && null !== options && "string" === typeof options.as) {
			var as = options.as, crossOrigin = getCrossOriginStringAs(as, options.crossOrigin);
			Internals.d.L(href, as, {
				crossOrigin,
				integrity: "string" === typeof options.integrity ? options.integrity : void 0,
				nonce: "string" === typeof options.nonce ? options.nonce : void 0,
				type: "string" === typeof options.type ? options.type : void 0,
				fetchPriority: "string" === typeof options.fetchPriority ? options.fetchPriority : void 0,
				referrerPolicy: "string" === typeof options.referrerPolicy ? options.referrerPolicy : void 0,
				imageSrcSet: "string" === typeof options.imageSrcSet ? options.imageSrcSet : void 0,
				imageSizes: "string" === typeof options.imageSizes ? options.imageSizes : void 0,
				media: "string" === typeof options.media ? options.media : void 0
			});
		}
	};
	exports.preloadModule = function(href, options) {
		if ("string" === typeof href) if (options) {
			var crossOrigin = getCrossOriginStringAs(options.as, options.crossOrigin);
			Internals.d.m(href, {
				as: "string" === typeof options.as && "script" !== options.as ? options.as : void 0,
				crossOrigin,
				integrity: "string" === typeof options.integrity ? options.integrity : void 0,
				nonce: "string" === typeof options.nonce ? options.nonce : void 0,
				fetchPriority: "string" === typeof options.fetchPriority ? options.fetchPriority : void 0
			});
		} else Internals.d.m(href);
	};
	exports.requestFormReset = function(form) {
		Internals.d.r(form);
	};
	exports.unstable_batchedUpdates = function(fn, a) {
		return fn(a);
	};
	exports.useFormState = function(action, initialState, permalink) {
		return ReactSharedInternals.H.useFormState(action, initialState, permalink);
	};
	exports.useFormStatus = function() {
		return ReactSharedInternals.H.useHostTransitionStatus();
	};
	exports.version = "19.3.1";
}));
// node_modules/react-dom/index.js
var require_react_dom = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	function checkDCE() {
		if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ === "undefined" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE !== "function") return;
		try {
			__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(checkDCE);
		} catch (err) {
			console.error(err);
		}
	}
	checkDCE();
	module.exports = require_react_dom_production();
}));
// node_modules/react-dom/cjs/react-dom-client.production.js
/**
* @license React
* react-dom-client.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_dom_client_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Scheduler = require_scheduler(), React = require_react(), ReactDOM = require_react_dom();
	function formatProdErrorMessage(code) {
		var url = "https://react.dev/errors/" + code;
		if (1 < arguments.length) {
			url += "?args[]=" + encodeURIComponent(arguments[1]);
			for (var i = 2; i < arguments.length; i++) url += "&args[]=" + encodeURIComponent(arguments[i]);
		}
		return "Minified React error #" + code + "; visit " + url + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
	}
	function isValidContainer(node) {
		return !(!node || 1 !== node.nodeType && 9 !== node.nodeType && 11 !== node.nodeType);
	}
	function getNearestMountedFiber(fiber) {
		for (var node = fiber, nextNode = node; nextNode && !nextNode.alternate;) node = nextNode, 0 !== (node.flags & 4098) && (fiber = node.return), nextNode = node.return;
		for (; node.return;) node = node.return;
		return 3 === node.tag ? fiber : null;
	}
	function getSuspenseInstanceFromFiber(fiber) {
		if (13 === fiber.tag) {
			var suspenseState = fiber.memoizedState;
			null === suspenseState && (fiber = fiber.alternate, null !== fiber && (suspenseState = fiber.memoizedState));
			if (null !== suspenseState) return suspenseState.dehydrated;
		}
		return null;
	}
	function getActivityInstanceFromFiber(fiber) {
		if (31 === fiber.tag) {
			var activityState = fiber.memoizedState;
			null === activityState && (fiber = fiber.alternate, null !== fiber && (activityState = fiber.memoizedState));
			if (null !== activityState) return activityState.dehydrated;
		}
		return null;
	}
	function assertIsMounted(fiber) {
		if (getNearestMountedFiber(fiber) !== fiber) throw Error(formatProdErrorMessage(188));
	}
	function findCurrentFiberUsingSlowPath(fiber) {
		var alternate = fiber.alternate;
		if (!alternate) {
			alternate = getNearestMountedFiber(fiber);
			if (null === alternate) throw Error(formatProdErrorMessage(188));
			return alternate !== fiber ? null : fiber;
		}
		for (var a = fiber, b = alternate;;) {
			var parentA = a.return;
			if (null === parentA) break;
			var parentB = parentA.alternate;
			if (null === parentB) {
				b = parentA.return;
				if (null !== b) {
					a = b;
					continue;
				}
				break;
			}
			if (parentA.child === parentB.child) {
				for (parentB = parentA.child; parentB;) {
					if (parentB === a) return assertIsMounted(parentA), fiber;
					if (parentB === b) return assertIsMounted(parentA), alternate;
					parentB = parentB.sibling;
				}
				throw Error(formatProdErrorMessage(188));
			}
			if (a.return !== b.return) a = parentA, b = parentB;
			else {
				for (var didFindChild = !1, child$0 = parentA.child; child$0;) {
					if (child$0 === a) {
						didFindChild = !0;
						a = parentA;
						b = parentB;
						break;
					}
					if (child$0 === b) {
						didFindChild = !0;
						b = parentA;
						a = parentB;
						break;
					}
					child$0 = child$0.sibling;
				}
				if (!didFindChild) {
					for (child$0 = parentB.child; child$0;) {
						if (child$0 === a) {
							didFindChild = !0;
							a = parentB;
							b = parentA;
							break;
						}
						if (child$0 === b) {
							didFindChild = !0;
							b = parentB;
							a = parentA;
							break;
						}
						child$0 = child$0.sibling;
					}
					if (!didFindChild) throw Error(formatProdErrorMessage(189));
				}
			}
			if (a.alternate !== b) throw Error(formatProdErrorMessage(190));
		}
		if (3 !== a.tag) throw Error(formatProdErrorMessage(188));
		return a.stateNode.current === a ? fiber : alternate;
	}
	function findCurrentHostFiberImpl(node) {
		var tag = node.tag;
		if (5 === tag || 26 === tag || 27 === tag || 6 === tag) return node;
		for (node = node.child; null !== node;) {
			tag = findCurrentHostFiberImpl(node);
			if (null !== tag) return tag;
			node = node.sibling;
		}
		return null;
	}
	function traverseVisibleInstancesAndTextInstances(child, searchWithinHosts, fn, a, b, c) {
		for (; null !== child;) {
			if ((5 === child.tag || 27 === child.tag || 6 === child.tag) && fn(child, a, b, c) || (22 !== child.tag || null === child.memoizedState) && (searchWithinHosts || 5 !== child.tag && 27 !== child.tag) && traverseVisibleInstancesAndTextInstances(child.child, searchWithinHosts, fn, a, b, c)) return !0;
			child = child.sibling;
		}
		return !1;
	}
	function getFragmentParentInstanceOrContainerFiber(fiber) {
		for (fiber = fiber.return; null !== fiber;) {
			if (3 === fiber.tag || 5 === fiber.tag || 27 === fiber.tag) return fiber;
			fiber = fiber.return;
		}
		return null;
	}
	function fiberIsPortaledIntoHost(fiber) {
		var foundPortalParent = !1;
		for (fiber = fiber.return; null !== fiber;) {
			4 === fiber.tag && (foundPortalParent = !0);
			if (3 === fiber.tag || 5 === fiber.tag || 27 === fiber.tag) break;
			fiber = fiber.return;
		}
		return foundPortalParent;
	}
	function getFragmentInstanceOrTextInstanceSiblings(fiber) {
		var result = [null, null], parentHostFiber = getFragmentParentInstanceOrContainerFiber(fiber);
		if (null === parentHostFiber) return result;
		findFragmentInstanceOrTextInstanceSiblings(result, fiber, parentHostFiber.child, { foundSelf: !1 });
		return result;
	}
	function findFragmentInstanceOrTextInstanceSiblings(result, self, child, state) {
		for (; null !== child;) {
			if (child === self) state.foundSelf = !0;
			else if (5 === child.tag || 27 === child.tag || 6 === child.tag) {
				if (state.foundSelf) return result[1] = child, !0;
				result[0] = child;
			} else if ((22 !== child.tag || null === child.memoizedState) && findFragmentInstanceOrTextInstanceSiblings(result, self, child.child, state)) return !0;
			child = child.sibling;
		}
		return !1;
	}
	function getInstanceFromHostFiber(fiber) {
		switch (fiber.tag) {
			case 5:
			case 27:
			case 6: return fiber.stateNode;
			case 3: return fiber.stateNode.containerInfo;
			default: throw Error(formatProdErrorMessage(559));
		}
	}
	var searchTarget = null, searchBoundary = null;
	function isFiberPrecedingCheck(child, target, boundary) {
		return child === boundary ? !0 : child === target ? (searchTarget = child, !0) : !1;
	}
	function isFiberFollowingCheck(child, target, boundary) {
		return child === boundary ? (searchBoundary = child, !1) : child === target ? (null !== searchBoundary && (searchTarget = child), !0) : !1;
	}
	function getParentForFragmentAncestors(inst) {
		if (null === inst) return null;
		do
			inst = null === inst ? null : inst.return;
		while (inst && 5 !== inst.tag && 27 !== inst.tag && 3 !== inst.tag);
		return inst ? inst : null;
	}
	function getLowestCommonAncestor(instA, instB, getParent) {
		for (var depthA = 0, tempA = instA; tempA; tempA = getParent(tempA)) depthA++;
		tempA = 0;
		for (var tempB = instB; tempB; tempB = getParent(tempB)) tempA++;
		for (; 0 < depthA - tempA;) instA = getParent(instA), depthA--;
		for (; 0 < tempA - depthA;) instB = getParent(instB), tempA--;
		for (; depthA--;) {
			if (instA === instB || null !== instB && instA === instB.alternate) return instA;
			instA = getParent(instA);
			instB = getParent(instB);
		}
		return null;
	}
	var assign = Object.assign, REACT_LEGACY_ELEMENT_TYPE = Symbol.for("react.element"), REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element"), REACT_PORTAL_TYPE = Symbol.for("react.portal"), REACT_FRAGMENT_TYPE = Symbol.for("react.fragment"), REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode"), REACT_PROFILER_TYPE = Symbol.for("react.profiler"), REACT_CONSUMER_TYPE = Symbol.for("react.consumer"), REACT_CONTEXT_TYPE = Symbol.for("react.context"), REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref"), REACT_SUSPENSE_TYPE = Symbol.for("react.suspense"), REACT_SUSPENSE_LIST_TYPE = Symbol.for("react.suspense_list"), REACT_MEMO_TYPE = Symbol.for("react.memo"), REACT_LAZY_TYPE = Symbol.for("react.lazy");
	var REACT_ACTIVITY_TYPE = Symbol.for("react.activity"), REACT_LEGACY_HIDDEN_TYPE = Symbol.for("react.legacy_hidden");
	var REACT_MEMO_CACHE_SENTINEL = Symbol.for("react.memo_cache_sentinel"), REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition"), REACT_RECOVERABLE_TYPE = Symbol.for("react.recoverable"), MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
	function getIteratorFn(maybeIterable) {
		if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
		maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
		return "function" === typeof maybeIterable ? maybeIterable : null;
	}
	var REACT_CLIENT_REFERENCE = Symbol.for("react.client.reference");
	function getComponentNameFromType(type) {
		if (null == type) return null;
		if ("function" === typeof type) return type.$$typeof === REACT_CLIENT_REFERENCE ? null : type.displayName || type.name || null;
		if ("string" === typeof type) return type;
		switch (type) {
			case REACT_FRAGMENT_TYPE: return "Fragment";
			case REACT_PROFILER_TYPE: return "Profiler";
			case REACT_STRICT_MODE_TYPE: return "StrictMode";
			case REACT_SUSPENSE_TYPE: return "Suspense";
			case REACT_SUSPENSE_LIST_TYPE: return "SuspenseList";
			case REACT_ACTIVITY_TYPE: return "Activity";
			case REACT_VIEW_TRANSITION_TYPE: return "ViewTransition";
		}
		if ("object" === typeof type) switch (type.$$typeof) {
			case REACT_PORTAL_TYPE: return "Portal";
			case REACT_CONTEXT_TYPE: return type.displayName || "Context";
			case REACT_CONSUMER_TYPE: return (type._context.displayName || "Context") + ".Consumer";
			case REACT_FORWARD_REF_TYPE:
				var innerType = type.render;
				type = type.displayName;
				type || (type = innerType.displayName || innerType.name || "", type = "" !== type ? "ForwardRef(" + type + ")" : "ForwardRef");
				return type;
			case REACT_MEMO_TYPE: return innerType = type.displayName || null, null !== innerType ? innerType : getComponentNameFromType(type.type) || "Memo";
			case REACT_LAZY_TYPE:
				innerType = type._payload;
				type = type._init;
				try {
					return getComponentNameFromType(type(innerType));
				} catch (x) {}
		}
		return null;
	}
	var isArrayImpl = Array.isArray, ReactSharedInternals = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, ReactDOMSharedInternals = ReactDOM.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, sharedNotPendingObject = {
		pending: !1,
		data: null,
		method: null,
		action: null
	}, valueStack = [], index = -1;
	function createCursor(defaultValue) {
		return { current: defaultValue };
	}
	function pop(cursor) {
		0 > index || (cursor.current = valueStack[index], valueStack[index] = null, index--);
	}
	function push(cursor, value) {
		index++;
		valueStack[index] = cursor.current;
		cursor.current = value;
	}
	var contextStackCursor = createCursor(null), contextFiberStackCursor = createCursor(null), rootInstanceStackCursor = createCursor(null), hostTransitionProviderCursor = createCursor(null);
	function pushHostContainer(fiber, nextRootInstance) {
		push(rootInstanceStackCursor, nextRootInstance);
		push(contextFiberStackCursor, fiber);
		push(contextStackCursor, null);
		switch (nextRootInstance.nodeType) {
			case 9:
			case 11:
				fiber = (fiber = nextRootInstance.documentElement) ? (fiber = fiber.namespaceURI) ? getOwnHostContext(fiber) : 0 : 0;
				break;
			default: if (fiber = nextRootInstance.tagName, nextRootInstance = nextRootInstance.namespaceURI) nextRootInstance = getOwnHostContext(nextRootInstance), fiber = getChildHostContextProd(nextRootInstance, fiber);
			else switch (fiber) {
				case "svg":
					fiber = 1;
					break;
				case "math":
					fiber = 2;
					break;
				default: fiber = 0;
			}
		}
		pop(contextStackCursor);
		push(contextStackCursor, fiber);
	}
	function popHostContainer() {
		pop(contextStackCursor);
		pop(contextFiberStackCursor);
		pop(rootInstanceStackCursor);
	}
	function pushHostContext(fiber) {
		var stateHook = fiber.memoizedState;
		null !== stateHook && (HostTransitionContext._currentValue = stateHook.memoizedState, push(hostTransitionProviderCursor, fiber));
		stateHook = contextStackCursor.current;
		var JSCompiler_inline_result = getChildHostContextProd(stateHook, fiber.type);
		stateHook !== JSCompiler_inline_result && (push(contextFiberStackCursor, fiber), push(contextStackCursor, JSCompiler_inline_result));
	}
	function popHostContext(fiber) {
		contextFiberStackCursor.current === fiber && (pop(contextStackCursor), pop(contextFiberStackCursor));
		hostTransitionProviderCursor.current === fiber && (pop(hostTransitionProviderCursor), HostTransitionContext._currentValue = sharedNotPendingObject);
	}
	var prefix, suffix;
	function describeBuiltInComponentFrame(name) {
		if (void 0 === prefix) try {
			throw Error();
		} catch (x) {
			var match = x.stack.trim().match(/\n( *(at )?)/);
			prefix = match && match[1] || "";
			suffix = -1 < x.stack.indexOf("\n    at") ? " (<anonymous>)" : -1 < x.stack.indexOf("@") ? "@unknown:0:0" : "";
		}
		return "\n" + prefix + name + suffix;
	}
	var reentry = !1;
	function describeNativeComponentFrame(fn, construct) {
		if (!fn || reentry) return "";
		reentry = !0;
		var previousPrepareStackTrace = Error.prepareStackTrace;
		Error.prepareStackTrace = void 0;
		try {
			var RunInRootFrame = { DetermineComponentFrameRoot: function() {
				try {
					if (construct) {
						var Fake = function() {
							throw Error();
						};
						Object.defineProperty(Fake.prototype, "props", { set: function() {
							throw Error();
						} });
						if ("object" === typeof Reflect && Reflect.construct) {
							try {
								Reflect.construct(Fake, []);
							} catch (x) {
								var control = x;
							}
							Reflect.construct(fn, [], Fake);
						} else {
							try {
								Fake.call();
							} catch (x$1) {
								control = x$1;
							}
							Fake = !1;
							try {
								var prevProps = Object.getOwnPropertyDescriptor(fn.prototype, "props");
								Object.defineProperty(fn.prototype, "props", {
									configurable: !0,
									set: function() {
										throw Error();
									}
								});
								Fake = !0;
								new fn();
							} finally {
								Fake && (void 0 !== prevProps ? Object.defineProperty(fn.prototype, "props", prevProps) : delete fn.prototype.props);
							}
						}
					} else {
						try {
							throw Error();
						} catch (x$2) {
							control = x$2;
						}
						(Fake = fn()) && "function" === typeof Fake.catch && Fake.catch(function() {});
					}
				} catch (sample) {
					if (sample && control && "string" === typeof sample.stack) return [sample.stack, control.stack];
				}
				return [null, null];
			} };
			RunInRootFrame.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
			var namePropDescriptor = Object.getOwnPropertyDescriptor(RunInRootFrame.DetermineComponentFrameRoot, "name");
			namePropDescriptor && namePropDescriptor.configurable && Object.defineProperty(RunInRootFrame.DetermineComponentFrameRoot, "name", { value: "DetermineComponentFrameRoot" });
			var _RunInRootFrame$Deter = RunInRootFrame.DetermineComponentFrameRoot(), sampleStack = _RunInRootFrame$Deter[0], controlStack = _RunInRootFrame$Deter[1];
			if (sampleStack && controlStack) {
				var sampleLines = sampleStack.split("\n"), controlLines = controlStack.split("\n");
				for (namePropDescriptor = RunInRootFrame = 0; RunInRootFrame < sampleLines.length && !sampleLines[RunInRootFrame].includes("DetermineComponentFrameRoot");) RunInRootFrame++;
				for (; namePropDescriptor < controlLines.length && !controlLines[namePropDescriptor].includes("DetermineComponentFrameRoot");) namePropDescriptor++;
				if (RunInRootFrame === sampleLines.length || namePropDescriptor === controlLines.length) for (RunInRootFrame = sampleLines.length - 1, namePropDescriptor = controlLines.length - 1; 1 <= RunInRootFrame && 0 <= namePropDescriptor && sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor];) namePropDescriptor--;
				for (; 1 <= RunInRootFrame && 0 <= namePropDescriptor; RunInRootFrame--, namePropDescriptor--) if (sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]) {
					if (1 !== RunInRootFrame || 1 !== namePropDescriptor) do
						if (RunInRootFrame--, namePropDescriptor--, 0 > namePropDescriptor || sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]) {
							var frame = "\n" + sampleLines[RunInRootFrame].replace(" at new ", " at ");
							fn.displayName && frame.includes("<anonymous>") && (frame = frame.replace("<anonymous>", fn.displayName));
							return frame;
						}
					while (1 <= RunInRootFrame && 0 <= namePropDescriptor);
					break;
				}
			}
		} finally {
			reentry = !1, Error.prepareStackTrace = previousPrepareStackTrace;
		}
		return (previousPrepareStackTrace = fn ? fn.displayName || fn.name : "") ? describeBuiltInComponentFrame(previousPrepareStackTrace) : "";
	}
	function describeFiber(fiber, childFiber) {
		switch (fiber.tag) {
			case 26:
			case 27:
			case 5: return describeBuiltInComponentFrame(fiber.type);
			case 16: return describeBuiltInComponentFrame("Lazy");
			case 13: return fiber.child !== childFiber && null !== childFiber ? describeBuiltInComponentFrame("Suspense Fallback") : describeBuiltInComponentFrame("Suspense");
			case 19: return describeBuiltInComponentFrame("SuspenseList");
			case 0:
			case 15: return describeNativeComponentFrame(fiber.type, !1);
			case 11: return describeNativeComponentFrame(fiber.type.render, !1);
			case 1: return describeNativeComponentFrame(fiber.type, !0);
			case 31: return describeBuiltInComponentFrame("Activity");
			case 30: return describeBuiltInComponentFrame("ViewTransition");
			default: return "";
		}
	}
	function getStackByFiberInDevAndProd(workInProgress) {
		try {
			var info = "", previous = null;
			do
				info += describeFiber(workInProgress, previous), previous = workInProgress, workInProgress = workInProgress.return;
			while (workInProgress);
			return info;
		} catch (x) {
			return "\nError generating stack: " + x.message + "\n" + x.stack;
		}
	}
	var hasOwnProperty = Object.prototype.hasOwnProperty, scheduleCallback$3 = Scheduler.unstable_scheduleCallback, cancelCallback$1 = Scheduler.unstable_cancelCallback, shouldYield = Scheduler.unstable_shouldYield, requestPaint = Scheduler.unstable_requestPaint, now = Scheduler.unstable_now, getCurrentPriorityLevel = Scheduler.unstable_getCurrentPriorityLevel, ImmediatePriority = Scheduler.unstable_ImmediatePriority, UserBlockingPriority = Scheduler.unstable_UserBlockingPriority, NormalPriority$1 = Scheduler.unstable_NormalPriority, LowPriority = Scheduler.unstable_LowPriority, IdlePriority = Scheduler.unstable_IdlePriority, log$1 = Scheduler.log, unstable_setDisableYieldValue = Scheduler.unstable_setDisableYieldValue, rendererID = null, injectedHook = null;
	function setIsStrictModeForDevtools(newIsStrictMode) {
		"function" === typeof log$1 && unstable_setDisableYieldValue(newIsStrictMode);
		if (injectedHook && "function" === typeof injectedHook.setStrictMode) try {
			injectedHook.setStrictMode(rendererID, newIsStrictMode);
		} catch (err) {}
	}
	var clz32 = Math.clz32 ? Math.clz32 : clz32Fallback, log = Math.log, LN2 = Math.LN2;
	function clz32Fallback(x) {
		x >>>= 0;
		return 0 === x ? 32 : 31 - (log(x) / LN2 | 0) | 0;
	}
	var nextTransitionUpdateLane = 256, nextTransitionDeferredLane = 262144, nextRetryLane = 4194304;
	function getHighestPriorityLanes(lanes) {
		var pendingSyncLanes = lanes & 42;
		if (0 !== pendingSyncLanes) return pendingSyncLanes;
		switch (lanes & -lanes) {
			case 1: return 1;
			case 2: return 2;
			case 4: return 4;
			case 8: return 8;
			case 16: return 16;
			case 32: return 32;
			case 64: return 64;
			case 128: return 128;
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072: return lanes & -lanes;
			case 262144:
			case 524288:
			case 1048576:
			case 2097152: return lanes & 3932160;
			case 4194304:
			case 8388608:
			case 16777216:
			case 33554432: return lanes & 62914560;
			case 67108864: return 67108864;
			case 0x8000000: return 0x8000000;
			case 268435456: return 268435456;
			case 536870912: return 536870912;
			case 0x40000000: return 0;
			default: return lanes;
		}
	}
	function getNextLanes(root, wipLanes, rootHasPendingCommit) {
		var pendingLanes = root.pendingLanes;
		if (0 === pendingLanes) return 0;
		var nextLanes = 0, suspendedLanes = root.suspendedLanes, pingedLanes = root.pingedLanes;
		root = root.warmLanes;
		var nonIdlePendingLanes = pendingLanes & 0x7ffffff;
		0 !== nonIdlePendingLanes ? (pendingLanes = nonIdlePendingLanes & ~suspendedLanes, 0 !== pendingLanes ? nextLanes = getHighestPriorityLanes(pendingLanes) : (pingedLanes &= nonIdlePendingLanes, 0 !== pingedLanes ? nextLanes = getHighestPriorityLanes(pingedLanes) : rootHasPendingCommit || (rootHasPendingCommit = nonIdlePendingLanes & ~root, 0 !== rootHasPendingCommit && (nextLanes = getHighestPriorityLanes(rootHasPendingCommit))))) : (nonIdlePendingLanes = pendingLanes & ~suspendedLanes, 0 !== nonIdlePendingLanes ? nextLanes = getHighestPriorityLanes(nonIdlePendingLanes) : 0 !== pingedLanes ? nextLanes = getHighestPriorityLanes(pingedLanes) : rootHasPendingCommit || (rootHasPendingCommit = pendingLanes & ~root, 0 !== rootHasPendingCommit && (nextLanes = getHighestPriorityLanes(rootHasPendingCommit))));
		return 0 === nextLanes ? 0 : 0 !== wipLanes && wipLanes !== nextLanes && 0 === (wipLanes & suspendedLanes) && (suspendedLanes = nextLanes & -nextLanes, rootHasPendingCommit = wipLanes & -wipLanes, suspendedLanes >= rootHasPendingCommit || 32 === suspendedLanes && 0 !== (rootHasPendingCommit & 4194048)) ? wipLanes : nextLanes;
	}
	function checkIfRootIsPrerendering(root, renderLanes) {
		return 0 === (root.pendingLanes & ~(root.suspendedLanes & ~root.pingedLanes) & renderLanes);
	}
	function getEntangledLanes(root, renderLanes) {
		0 !== (renderLanes & 8) && (renderLanes |= renderLanes & 32);
		var allEntangledLanes = root.entangledLanes;
		if (0 !== allEntangledLanes) for (root = root.entanglements, allEntangledLanes &= renderLanes; 0 < allEntangledLanes;) {
			var index$4 = 31 - clz32(allEntangledLanes), lane = 1 << index$4;
			renderLanes |= root[index$4];
			allEntangledLanes &= ~lane;
		}
		return renderLanes;
	}
	function computeExpirationTime(lane, currentTime) {
		switch (lane) {
			case 1:
			case 2:
			case 4:
			case 8:
			case 64: return currentTime + 250;
			case 16:
			case 32:
			case 128:
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072:
			case 262144:
			case 524288:
			case 1048576:
			case 2097152: return currentTime + 5e3;
			case 4194304:
			case 8388608:
			case 16777216:
			case 33554432: return -1;
			case 67108864:
			case 0x8000000:
			case 268435456:
			case 536870912:
			case 0x40000000: return -1;
			default: return -1;
		}
	}
	function claimNextRetryLane() {
		var lane = nextRetryLane;
		nextRetryLane <<= 1;
		0 === (nextRetryLane & 62914560) && (nextRetryLane = 4194304);
		return lane;
	}
	function createLaneMap(initial) {
		for (var laneMap = [], i = 0; 31 > i; i++) laneMap.push(initial);
		return laneMap;
	}
	function markRootUpdated$1(root, updateLane) {
		root.pendingLanes |= updateLane;
		268435456 !== updateLane && (root.suspendedLanes = 0, root.pingedLanes = 0, root.warmLanes = 0);
	}
	function markRootFinished(root, finishedLanes, remainingLanes, spawnedLane, updatedLanes, suspendedRetryLanes) {
		var previouslyPendingLanes = root.pendingLanes;
		root.pendingLanes = remainingLanes;
		root.suspendedLanes = 0;
		root.pingedLanes = 0;
		root.warmLanes = 0;
		root.expiredLanes &= remainingLanes;
		root.entangledLanes &= remainingLanes;
		root.errorRecoveryDisabledLanes &= remainingLanes;
		root.shellSuspendCounter = 0;
		var entanglements = root.entanglements, expirationTimes = root.expirationTimes, hiddenUpdates = root.hiddenUpdates;
		for (remainingLanes = previouslyPendingLanes & ~remainingLanes; 0 < remainingLanes;) {
			var index$7 = 31 - clz32(remainingLanes), lane = 1 << index$7;
			entanglements[index$7] = 0;
			expirationTimes[index$7] = -1;
			var hiddenUpdatesForLane = hiddenUpdates[index$7];
			if (null !== hiddenUpdatesForLane) for (hiddenUpdates[index$7] = null, index$7 = 0; index$7 < hiddenUpdatesForLane.length; index$7++) {
				var update = hiddenUpdatesForLane[index$7];
				null !== update && (update.lane &= -536870913);
			}
			remainingLanes &= ~lane;
		}
		0 !== spawnedLane && markSpawnedDeferredLane(root, spawnedLane, 0);
		0 !== suspendedRetryLanes && 0 === updatedLanes && 0 !== root.tag && (root.suspendedLanes |= suspendedRetryLanes & ~(previouslyPendingLanes & ~finishedLanes));
	}
	function markSpawnedDeferredLane(root, spawnedLane, entangledLanes) {
		root.pendingLanes |= spawnedLane;
		root.suspendedLanes &= ~spawnedLane;
		var spawnedLaneIndex = 31 - clz32(spawnedLane);
		root.entangledLanes |= spawnedLane;
		root.entanglements[spawnedLaneIndex] = root.entanglements[spawnedLaneIndex] | 0x40000000 | entangledLanes & 261930;
	}
	function markRootEntangled(root, entangledLanes) {
		var rootEntangledLanes = root.entangledLanes |= entangledLanes;
		for (root = root.entanglements; rootEntangledLanes;) {
			var index$8 = 31 - clz32(rootEntangledLanes), lane = 1 << index$8;
			lane & entangledLanes | root[index$8] & entangledLanes && (root[index$8] |= entangledLanes);
			rootEntangledLanes &= ~lane;
		}
	}
	function getBumpedLaneForHydration(root, renderLanes) {
		var renderLane = renderLanes & -renderLanes;
		renderLane = 0 !== (renderLane & 42) ? 1 : getBumpedLaneForHydrationByLane(renderLane);
		return 0 !== (renderLane & (root.suspendedLanes | renderLanes)) ? 0 : renderLane;
	}
	function getBumpedLaneForHydrationByLane(lane) {
		switch (lane) {
			case 2:
				lane = 1;
				break;
			case 8:
				lane = 4;
				break;
			case 32:
				lane = 16;
				break;
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072:
			case 262144:
			case 524288:
			case 1048576:
			case 2097152:
			case 4194304:
			case 8388608:
			case 16777216:
			case 33554432:
				lane = 128;
				break;
			case 268435456:
				lane = 0x8000000;
				break;
			default: lane = 0;
		}
		return lane;
	}
	function lanesToEventPriority(lanes) {
		lanes &= -lanes;
		return 2 < lanes ? 8 < lanes ? 0 !== (lanes & 0x7ffffff) ? 32 : 268435456 : 8 : 2;
	}
	function resolveUpdatePriority() {
		var updatePriority = ReactDOMSharedInternals.p;
		if (0 !== updatePriority) return updatePriority;
		updatePriority = window.event;
		return void 0 === updatePriority ? 32 : getEventPriority(updatePriority.type);
	}
	function runWithPriority(priority, fn) {
		var previousPriority = ReactDOMSharedInternals.p;
		try {
			return ReactDOMSharedInternals.p = priority, fn();
		} finally {
			ReactDOMSharedInternals.p = previousPriority;
		}
	}
	var randomKey = Math.random().toString(36).slice(2), internalInstanceKey = "__reactFiber$" + randomKey, internalPropsKey = "__reactProps$" + randomKey, internalContainerInstanceKey = "__reactContainer$" + randomKey, internalEventHandlersKey = "__reactEvents$" + randomKey, internalEventHandlerListenersKey = "__reactListeners$" + randomKey, internalEventHandlesSetKey = "__reactHandles$" + randomKey, internalRootNodeResourcesKey = "__reactResources$" + randomKey, internalHoistableMarker = "__reactMarker$" + randomKey, internalLoadPendingKey = "__reactLoad$" + randomKey;
	function detachDeletedInstance(node) {
		delete node[internalInstanceKey];
		delete node[internalPropsKey];
		delete node[internalEventHandlerListenersKey];
		delete node[internalEventHandlesSetKey];
	}
	function getClosestInstanceFromNode(targetNode) {
		var targetInst;
		if (targetInst = targetNode[internalInstanceKey]) return targetInst;
		for (var parentNode = targetNode.parentNode; parentNode;) {
			if (targetInst = parentNode[internalContainerInstanceKey] || parentNode[internalInstanceKey]) {
				parentNode = targetInst.alternate;
				if (null !== targetInst.child || null !== parentNode && null !== parentNode.child) for (targetNode = getParentHydrationBoundary(targetNode); null !== targetNode;) {
					if (parentNode = targetNode[internalInstanceKey]) return parentNode;
					targetNode = getParentHydrationBoundary(targetNode);
				}
				return targetInst;
			}
			targetNode = parentNode;
			parentNode = targetNode.parentNode;
		}
		return null;
	}
	function getInstanceFromNode(node) {
		if (node = node[internalInstanceKey] || node[internalContainerInstanceKey]) {
			var tag = node.tag;
			if (5 === tag || 6 === tag || 13 === tag || 31 === tag || 26 === tag || 27 === tag || 3 === tag) return node;
		}
		return null;
	}
	function getNodeFromInstance(inst) {
		var tag = inst.tag;
		if (5 === tag || 26 === tag || 27 === tag || 6 === tag) return inst.stateNode;
		throw Error(formatProdErrorMessage(33));
	}
	function getResourcesFromRoot(root) {
		var resources = root[internalRootNodeResourcesKey];
		resources || (resources = root[internalRootNodeResourcesKey] = {
			hoistableStyles: /* @__PURE__ */ new Map(),
			hoistableScripts: /* @__PURE__ */ new Map()
		});
		return resources;
	}
	function markNodeAsHoistable(node) {
		node[internalHoistableMarker] = !0;
	}
	function clearPendingLoadOnNode(node) {
		node[internalLoadPendingKey] = void 0;
	}
	var allNativeEvents = /* @__PURE__ */ new Set(), registrationNameDependencies = {};
	function registerTwoPhaseEvent(registrationName, dependencies) {
		registerDirectEvent(registrationName, dependencies);
		registerDirectEvent(registrationName + "Capture", dependencies);
	}
	function registerDirectEvent(registrationName, dependencies) {
		registrationNameDependencies[registrationName] = dependencies;
		for (registrationName = 0; registrationName < dependencies.length; registrationName++) allNativeEvents.add(dependencies[registrationName]);
	}
	var VALID_ATTRIBUTE_NAME_REGEX = RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"), illegalAttributeNameCache = {}, validatedAttributeNameCache = {};
	function isAttributeNameSafe(attributeName) {
		if (hasOwnProperty.call(validatedAttributeNameCache, attributeName)) return !0;
		if (hasOwnProperty.call(illegalAttributeNameCache, attributeName)) return !1;
		if (VALID_ATTRIBUTE_NAME_REGEX.test(attributeName)) return validatedAttributeNameCache[attributeName] = !0;
		illegalAttributeNameCache[attributeName] = !0;
		return !1;
	}
	var viewTransitionMutationContext = !1;
	function pushMutationContext() {
		var prev = viewTransitionMutationContext;
		viewTransitionMutationContext = !1;
		return prev;
	}
	function setValueForAttribute(node, name, value) {
		if (isAttributeNameSafe(name)) if (null === value) node.removeAttribute(name);
		else {
			switch (typeof value) {
				case "undefined":
				case "function":
				case "symbol":
					node.removeAttribute(name);
					return;
				case "boolean":
					var prefix$10 = name.toLowerCase().slice(0, 5);
					if ("data-" !== prefix$10 && "aria-" !== prefix$10) {
						node.removeAttribute(name);
						return;
					}
			}
			node.setAttribute(name, value);
		}
	}
	function setValueForKnownAttribute(node, name, value) {
		if (null === value) node.removeAttribute(name);
		else {
			switch (typeof value) {
				case "undefined":
				case "function":
				case "symbol":
				case "boolean":
					node.removeAttribute(name);
					return;
			}
			node.setAttribute(name, value);
		}
	}
	function setValueForNamespacedAttribute(node, namespace, name, value) {
		if (null === value) node.removeAttribute(name);
		else {
			switch (typeof value) {
				case "undefined":
				case "function":
				case "symbol":
				case "boolean":
					node.removeAttribute(name);
					return;
			}
			node.setAttributeNS(namespace, name, value);
		}
	}
	function getToStringValue(value) {
		switch (typeof value) {
			case "bigint":
			case "boolean":
			case "number":
			case "string":
			case "undefined": return value;
			case "object": return value;
			default: return "";
		}
	}
	function isCheckable(elem) {
		var type = elem.type;
		return (elem = elem.nodeName) && "input" === elem.toLowerCase() && ("checkbox" === type || "radio" === type);
	}
	function trackValueOnNode(node, valueField, currentValue) {
		var descriptor = Object.getOwnPropertyDescriptor(node.constructor.prototype, valueField);
		if (!node.hasOwnProperty(valueField) && "undefined" !== typeof descriptor && "function" === typeof descriptor.get && "function" === typeof descriptor.set) {
			var get = descriptor.get, set = descriptor.set;
			Object.defineProperty(node, valueField, {
				configurable: !0,
				get: function() {
					return get.call(this);
				},
				set: function(value) {
					currentValue = "" + value;
					set.call(this, value);
				}
			});
			Object.defineProperty(node, valueField, { enumerable: descriptor.enumerable });
			return {
				getValue: function() {
					return currentValue;
				},
				setValue: function(value) {
					currentValue = "" + value;
				},
				stopTracking: function() {
					node._valueTracker = null;
					delete node[valueField];
				}
			};
		}
	}
	function track(node) {
		if (!node._valueTracker) {
			var valueField = isCheckable(node) ? "checked" : "value";
			node._valueTracker = trackValueOnNode(node, valueField, "" + node[valueField]);
		}
	}
	function updateValueIfChanged(node) {
		if (!node) return !1;
		var tracker = node._valueTracker;
		if (!tracker) return !0;
		var lastValue = tracker.getValue();
		var value = "";
		node && (value = isCheckable(node) ? node.checked ? "true" : "false" : node.value);
		node = value;
		return node !== lastValue ? (tracker.setValue(node), !0) : !1;
	}
	var escapeSelectorAttributeValueInsideDoubleQuotesRegex = /[\n"\\]/g;
	function escapeSelectorAttributeValueInsideDoubleQuotes(value) {
		return value.replace(escapeSelectorAttributeValueInsideDoubleQuotesRegex, function(ch) {
			return "\\" + ch.charCodeAt(0).toString(16) + " ";
		});
	}
	function updateInput(element, value, defaultValue, lastDefaultValue, checked, defaultChecked, type, name) {
		element.name = "";
		null != type && "function" !== typeof type && "symbol" !== typeof type && "boolean" !== typeof type ? element.type = type : element.removeAttribute("type");
		if (null != value) if ("number" === type) {
			if (0 === value && "" === element.value || element.value != value) element.value = "" + getToStringValue(value);
		} else element.value !== "" + getToStringValue(value) && (element.value = "" + getToStringValue(value));
		else "submit" !== type && "reset" !== type || element.removeAttribute("value");
		null != value ? "number" === type && element.value == value ? setDefaultValue(element, getToStringValue(element.value)) : setDefaultValue(element, getToStringValue(value)) : null != defaultValue ? setDefaultValue(element, getToStringValue(defaultValue)) : null != lastDefaultValue && element.removeAttribute("value");
		null == checked && null != defaultChecked && (element.defaultChecked = !!defaultChecked);
		null != checked && (element.checked = checked && "function" !== typeof checked && "symbol" !== typeof checked);
		null != name && "function" !== typeof name && "symbol" !== typeof name && "boolean" !== typeof name ? element.name = "" + getToStringValue(name) : element.removeAttribute("name");
	}
	function initInput(element, value, defaultValue, checked, defaultChecked, type, name, isHydrating) {
		null != type && "function" !== typeof type && "symbol" !== typeof type && "boolean" !== typeof type && (element.type = type);
		if (null != value || null != defaultValue) {
			if (!("submit" !== type && "reset" !== type || void 0 !== value && null !== value)) {
				track(element);
				return;
			}
			defaultValue = null != defaultValue ? "" + getToStringValue(defaultValue) : "";
			value = null != value ? "" + getToStringValue(value) : defaultValue;
			isHydrating || value === element.value || (element.value = value);
			element.defaultValue = value;
		}
		checked = null != checked ? checked : defaultChecked;
		checked = "function" !== typeof checked && "symbol" !== typeof checked && !!checked;
		element.checked = isHydrating ? element.checked : !!checked;
		element.defaultChecked = !!checked;
		null != name && "function" !== typeof name && "symbol" !== typeof name && "boolean" !== typeof name && (element.name = name);
		track(element);
	}
	function setDefaultValue(node, value) {
		node.defaultValue !== "" + value && (node.defaultValue = "" + value);
	}
	function updateOptions(node, multiple, propValue, setDefaultSelected) {
		node = node.options;
		if (multiple) {
			multiple = {};
			for (var i = 0; i < propValue.length; i++) multiple["$" + propValue[i]] = !0;
			for (propValue = 0; propValue < node.length; propValue++) i = multiple.hasOwnProperty("$" + node[propValue].value), node[propValue].selected !== i && (node[propValue].selected = i), i && setDefaultSelected && (node[propValue].defaultSelected = !0);
		} else {
			propValue = "" + getToStringValue(propValue);
			multiple = null;
			for (i = 0; i < node.length; i++) {
				if (node[i].value === propValue) {
					node[i].selected = !0;
					setDefaultSelected && (node[i].defaultSelected = !0);
					return;
				}
				null !== multiple || node[i].disabled || (multiple = node[i]);
			}
			null !== multiple && (multiple.selected = !0);
		}
	}
	function updateTextarea(element, value, defaultValue) {
		if (null != value && (value = "" + getToStringValue(value), value !== element.value && (element.value = value), null == defaultValue)) {
			element.defaultValue !== value && (element.defaultValue = value);
			return;
		}
		element.defaultValue = null != defaultValue ? "" + getToStringValue(defaultValue) : "";
	}
	function initTextarea(element, value, defaultValue, children) {
		if (null == value) {
			if (null != children) {
				if (null != defaultValue) throw Error(formatProdErrorMessage(92));
				if (isArrayImpl(children)) {
					if (1 < children.length) throw Error(formatProdErrorMessage(93));
					children = children[0];
				}
				defaultValue = children;
			}
			defaultValue ??= "";
			value = defaultValue;
		}
		defaultValue = getToStringValue(value);
		element.defaultValue = defaultValue;
		children = element.textContent;
		children === defaultValue && "" !== children && null !== children && (element.value = children);
		track(element);
	}
	function setTextContent(node, text) {
		if (text) {
			var firstChild = node.firstChild;
			if (firstChild && firstChild === node.lastChild && 3 === firstChild.nodeType) {
				firstChild.nodeValue = text;
				return;
			}
		}
		node.textContent = text;
	}
	var unitlessNumbers = new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));
	function setValueForStyle(style, styleName, value) {
		var isCustomProperty = 0 === styleName.indexOf("--");
		null == value || "boolean" === typeof value || "" === value ? isCustomProperty ? style.setProperty(styleName, "") : "float" === styleName ? style.cssFloat = "" : style[styleName] = "" : isCustomProperty ? style.setProperty(styleName, value) : "number" !== typeof value || 0 === value || unitlessNumbers.has(styleName) ? "float" === styleName ? style.cssFloat = value : style[styleName] = ("" + value).trim() : style[styleName] = value + "px";
	}
	function setValueForStyles(node, styles, prevStyles) {
		if (null != styles && "object" !== typeof styles) throw Error(formatProdErrorMessage(62));
		node = node.style;
		if (null != prevStyles) {
			for (var styleName in prevStyles) !prevStyles.hasOwnProperty(styleName) || null != styles && styles.hasOwnProperty(styleName) || (0 === styleName.indexOf("--") ? node.setProperty(styleName, "") : "float" === styleName ? node.cssFloat = "" : node[styleName] = "", viewTransitionMutationContext = !0);
			for (var styleName$16 in styles) styleName = styles[styleName$16], styles.hasOwnProperty(styleName$16) && prevStyles[styleName$16] !== styleName && (setValueForStyle(node, styleName$16, styleName), viewTransitionMutationContext = !0);
		} else for (var styleName$17 in styles) styles.hasOwnProperty(styleName$17) && setValueForStyle(node, styleName$17, styles[styleName$17]);
	}
	function isCustomElement(tagName) {
		if (-1 === tagName.indexOf("-")) return !1;
		switch (tagName) {
			case "annotation-xml":
			case "color-profile":
			case "font-face":
			case "font-face-src":
			case "font-face-uri":
			case "font-face-format":
			case "font-face-name":
			case "missing-glyph": return !1;
			default: return !0;
		}
	}
	var aliases = /* @__PURE__ */ new Map([
		["acceptCharset", "accept-charset"],
		["htmlFor", "for"],
		["httpEquiv", "http-equiv"],
		["crossOrigin", "crossorigin"],
		["accentHeight", "accent-height"],
		["alignmentBaseline", "alignment-baseline"],
		["arabicForm", "arabic-form"],
		["baselineShift", "baseline-shift"],
		["capHeight", "cap-height"],
		["clipPath", "clip-path"],
		["clipRule", "clip-rule"],
		["colorInterpolation", "color-interpolation"],
		["colorInterpolationFilters", "color-interpolation-filters"],
		["colorProfile", "color-profile"],
		["colorRendering", "color-rendering"],
		["dominantBaseline", "dominant-baseline"],
		["enableBackground", "enable-background"],
		["fillOpacity", "fill-opacity"],
		["fillRule", "fill-rule"],
		["floodColor", "flood-color"],
		["floodOpacity", "flood-opacity"],
		["fontFamily", "font-family"],
		["fontSize", "font-size"],
		["fontSizeAdjust", "font-size-adjust"],
		["fontStretch", "font-stretch"],
		["fontStyle", "font-style"],
		["fontVariant", "font-variant"],
		["fontWeight", "font-weight"],
		["glyphName", "glyph-name"],
		["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
		["glyphOrientationVertical", "glyph-orientation-vertical"],
		["horizAdvX", "horiz-adv-x"],
		["horizOriginX", "horiz-origin-x"],
		["imageRendering", "image-rendering"],
		["letterSpacing", "letter-spacing"],
		["lightingColor", "lighting-color"],
		["markerEnd", "marker-end"],
		["markerMid", "marker-mid"],
		["markerStart", "marker-start"],
		["maskType", "mask-type"],
		["overlinePosition", "overline-position"],
		["overlineThickness", "overline-thickness"],
		["paintOrder", "paint-order"],
		["panose-1", "panose-1"],
		["pointerEvents", "pointer-events"],
		["renderingIntent", "rendering-intent"],
		["shapeRendering", "shape-rendering"],
		["stopColor", "stop-color"],
		["stopOpacity", "stop-opacity"],
		["strikethroughPosition", "strikethrough-position"],
		["strikethroughThickness", "strikethrough-thickness"],
		["strokeDasharray", "stroke-dasharray"],
		["strokeDashoffset", "stroke-dashoffset"],
		["strokeLinecap", "stroke-linecap"],
		["strokeLinejoin", "stroke-linejoin"],
		["strokeMiterlimit", "stroke-miterlimit"],
		["strokeOpacity", "stroke-opacity"],
		["strokeWidth", "stroke-width"],
		["textAnchor", "text-anchor"],
		["textDecoration", "text-decoration"],
		["textRendering", "text-rendering"],
		["transformOrigin", "transform-origin"],
		["underlinePosition", "underline-position"],
		["underlineThickness", "underline-thickness"],
		["unicodeBidi", "unicode-bidi"],
		["unicodeRange", "unicode-range"],
		["unitsPerEm", "units-per-em"],
		["vAlphabetic", "v-alphabetic"],
		["vHanging", "v-hanging"],
		["vIdeographic", "v-ideographic"],
		["vMathematical", "v-mathematical"],
		["vectorEffect", "vector-effect"],
		["vertAdvY", "vert-adv-y"],
		["vertOriginX", "vert-origin-x"],
		["vertOriginY", "vert-origin-y"],
		["wordSpacing", "word-spacing"],
		["writingMode", "writing-mode"],
		["xmlnsXlink", "xmlns:xlink"],
		["xHeight", "x-height"]
	]), isJavaScriptProtocol = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
	function sanitizeURL(url) {
		return isJavaScriptProtocol.test("" + url) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : url;
	}
	function noop$1() {}
	var currentReplayingEvent = null;
	function getEventTarget(nativeEvent) {
		nativeEvent = nativeEvent.target || nativeEvent.srcElement || window;
		nativeEvent.correspondingUseElement && (nativeEvent = nativeEvent.correspondingUseElement);
		return 3 === nativeEvent.nodeType ? nativeEvent.parentNode : nativeEvent;
	}
	var restoreTarget = null, restoreQueue = null;
	function restoreStateOfTarget(target) {
		var internalInstance = getInstanceFromNode(target);
		if (internalInstance && (target = internalInstance.stateNode)) {
			var props = target[internalPropsKey] || null;
			a: switch (target = internalInstance.stateNode, internalInstance.type) {
				case "input":
					updateInput(target, props.value, props.defaultValue, props.defaultValue, props.checked, props.defaultChecked, props.type, props.name);
					internalInstance = props.name;
					if ("radio" === props.type && null != internalInstance) {
						for (props = target; props.parentNode;) props = props.parentNode;
						props = props.querySelectorAll("input[name=\"" + escapeSelectorAttributeValueInsideDoubleQuotes("" + internalInstance) + "\"][type=\"radio\"]");
						for (internalInstance = 0; internalInstance < props.length; internalInstance++) {
							var otherNode = props[internalInstance];
							if (otherNode !== target && otherNode.form === target.form) {
								var otherProps = otherNode[internalPropsKey] || null;
								if (!otherProps) throw Error(formatProdErrorMessage(90));
								updateInput(otherNode, otherProps.value, otherProps.defaultValue, otherProps.defaultValue, otherProps.checked, otherProps.defaultChecked, otherProps.type, otherProps.name);
							}
						}
						for (internalInstance = 0; internalInstance < props.length; internalInstance++) otherNode = props[internalInstance], otherNode.form === target.form && updateValueIfChanged(otherNode);
					}
					break a;
				case "textarea":
					updateTextarea(target, props.value, props.defaultValue);
					break a;
				case "select": internalInstance = props.value, null != internalInstance && updateOptions(target, !!props.multiple, internalInstance, !1);
			}
		}
	}
	var isInsideEventHandler = !1;
	function batchedUpdates$1(fn, a, b) {
		if (isInsideEventHandler) return fn(a, b);
		isInsideEventHandler = !0;
		try {
			return fn(a);
		} finally {
			if (isInsideEventHandler = !1, null !== restoreTarget || null !== restoreQueue) {
				if (flushSyncWork$1(), restoreTarget && (a = restoreTarget, fn = restoreQueue, restoreQueue = restoreTarget = null, restoreStateOfTarget(a), fn)) for (a = 0; a < fn.length; a++) restoreStateOfTarget(fn[a]);
			}
		}
	}
	function getListener(inst, registrationName) {
		var stateNode = inst.stateNode;
		if (null === stateNode) return null;
		var props = stateNode[internalPropsKey] || null;
		if (null === props) return null;
		stateNode = props[registrationName];
		a: switch (registrationName) {
			case "onClick":
			case "onClickCapture":
			case "onDoubleClick":
			case "onDoubleClickCapture":
			case "onMouseDown":
			case "onMouseDownCapture":
			case "onMouseMove":
			case "onMouseMoveCapture":
			case "onMouseUp":
			case "onMouseUpCapture":
			case "onMouseEnter":
				(props = !props.disabled) || (inst = inst.type, props = !("button" === inst || "input" === inst || "select" === inst || "textarea" === inst));
				inst = !props;
				break a;
			default: inst = !1;
		}
		if (inst) return null;
		if (stateNode && "function" !== typeof stateNode) throw Error(formatProdErrorMessage(231, registrationName, typeof stateNode));
		return stateNode;
	}
	var canUseDOM = !("undefined" === typeof window || "undefined" === typeof window.document || "undefined" === typeof window.document.createElement), passiveBrowserEventsSupported = !1;
	if (canUseDOM) try {
		var options = {};
		Object.defineProperty(options, "passive", { get: function() {
			passiveBrowserEventsSupported = !0;
		} });
		window.addEventListener("test", options, options);
		window.removeEventListener("test", options, options);
	} catch (e) {
		passiveBrowserEventsSupported = !1;
	}
	var root = null, startText = null, fallbackText = null;
	function getData() {
		if (fallbackText) return fallbackText;
		var start, startValue = startText, startLength = startValue.length, end, endValue = "value" in root ? root.value : root.textContent, endLength = endValue.length;
		for (start = 0; start < startLength && startValue[start] === endValue[start]; start++);
		var minEnd = startLength - start;
		for (end = 1; end <= minEnd && startValue[startLength - end] === endValue[endLength - end]; end++);
		return fallbackText = endValue.slice(start, 1 < end ? 1 - end : void 0);
	}
	function getEventCharCode(nativeEvent) {
		var keyCode = nativeEvent.keyCode;
		"charCode" in nativeEvent ? (nativeEvent = nativeEvent.charCode, 0 === nativeEvent && 13 === keyCode && (nativeEvent = 13)) : nativeEvent = keyCode;
		10 === nativeEvent && (nativeEvent = 13);
		return 32 <= nativeEvent || 13 === nativeEvent ? nativeEvent : 0;
	}
	function functionThatReturnsTrue() {
		return !0;
	}
	function functionThatReturnsFalse() {
		return !1;
	}
	function createSyntheticEvent(Interface) {
		function SyntheticBaseEvent(reactName, reactEventType, targetInst, nativeEvent, nativeEventTarget) {
			this._reactName = reactName;
			this._targetInst = targetInst;
			this.type = reactEventType;
			this.nativeEvent = nativeEvent;
			this.target = nativeEventTarget;
			this.currentTarget = null;
			for (var propName in Interface) Interface.hasOwnProperty(propName) && (reactName = Interface[propName], this[propName] = reactName ? reactName(nativeEvent) : nativeEvent[propName]);
			this.isDefaultPrevented = (null != nativeEvent.defaultPrevented ? nativeEvent.defaultPrevented : !1 === nativeEvent.returnValue) ? functionThatReturnsTrue : functionThatReturnsFalse;
			this.isPropagationStopped = functionThatReturnsFalse;
			return this;
		}
		assign(SyntheticBaseEvent.prototype, {
			preventDefault: function() {
				this.defaultPrevented = !0;
				var event = this.nativeEvent;
				event && (event.preventDefault ? event.preventDefault() : "unknown" !== typeof event.returnValue && (event.returnValue = !1), this.isDefaultPrevented = functionThatReturnsTrue);
			},
			stopPropagation: function() {
				var event = this.nativeEvent;
				event && (event.stopPropagation ? event.stopPropagation() : "unknown" !== typeof event.cancelBubble && (event.cancelBubble = !0), this.isPropagationStopped = functionThatReturnsTrue);
			},
			persist: function() {},
			isPersistent: functionThatReturnsTrue
		});
		return SyntheticBaseEvent;
	}
	var EventInterface = {
		eventPhase: 0,
		bubbles: 0,
		cancelable: 0,
		timeStamp: function(event) {
			return event.timeStamp || Date.now();
		},
		defaultPrevented: 0,
		isTrusted: 0
	}, SyntheticEvent = createSyntheticEvent(EventInterface), UIEventInterface = assign({}, EventInterface, {
		view: 0,
		detail: 0
	}), SyntheticUIEvent = createSyntheticEvent(UIEventInterface), lastMovementX, lastMovementY, lastMouseEvent, MouseEventInterface = assign({}, UIEventInterface, {
		screenX: 0,
		screenY: 0,
		clientX: 0,
		clientY: 0,
		pageX: 0,
		pageY: 0,
		ctrlKey: 0,
		shiftKey: 0,
		altKey: 0,
		metaKey: 0,
		getModifierState: getEventModifierState,
		button: 0,
		buttons: 0,
		relatedTarget: function(event) {
			return void 0 === event.relatedTarget ? event.fromElement === event.srcElement ? event.toElement : event.fromElement : event.relatedTarget;
		},
		movementX: function(event) {
			if ("movementX" in event) return event.movementX;
			event !== lastMouseEvent && (lastMouseEvent && "mousemove" === event.type ? (lastMovementX = event.screenX - lastMouseEvent.screenX, lastMovementY = event.screenY - lastMouseEvent.screenY) : lastMovementY = lastMovementX = 0, lastMouseEvent = event);
			return lastMovementX;
		},
		movementY: function(event) {
			return "movementY" in event ? event.movementY : lastMovementY;
		}
	}), SyntheticMouseEvent = createSyntheticEvent(MouseEventInterface), SyntheticDragEvent = createSyntheticEvent(assign({}, MouseEventInterface, { dataTransfer: 0 })), SyntheticFocusEvent = createSyntheticEvent(assign({}, UIEventInterface, { relatedTarget: 0 })), SyntheticAnimationEvent = createSyntheticEvent(assign({}, EventInterface, {
		animationName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), SyntheticClipboardEvent = createSyntheticEvent(assign({}, EventInterface, { clipboardData: function(event) {
		return "clipboardData" in event ? event.clipboardData : window.clipboardData;
	} })), SyntheticCompositionEvent = createSyntheticEvent(assign({}, EventInterface, { data: 0 })), normalizeKey = {
		Esc: "Escape",
		Spacebar: " ",
		Left: "ArrowLeft",
		Up: "ArrowUp",
		Right: "ArrowRight",
		Down: "ArrowDown",
		Del: "Delete",
		Win: "OS",
		Menu: "ContextMenu",
		Apps: "ContextMenu",
		Scroll: "ScrollLock",
		MozPrintableKey: "Unidentified"
	}, translateToKey = {
		8: "Backspace",
		9: "Tab",
		12: "Clear",
		13: "Enter",
		16: "Shift",
		17: "Control",
		18: "Alt",
		19: "Pause",
		20: "CapsLock",
		27: "Escape",
		32: " ",
		33: "PageUp",
		34: "PageDown",
		35: "End",
		36: "Home",
		37: "ArrowLeft",
		38: "ArrowUp",
		39: "ArrowRight",
		40: "ArrowDown",
		45: "Insert",
		46: "Delete",
		112: "F1",
		113: "F2",
		114: "F3",
		115: "F4",
		116: "F5",
		117: "F6",
		118: "F7",
		119: "F8",
		120: "F9",
		121: "F10",
		122: "F11",
		123: "F12",
		144: "NumLock",
		145: "ScrollLock",
		224: "Meta"
	}, modifierKeyToProp = {
		Alt: "altKey",
		Control: "ctrlKey",
		Meta: "metaKey",
		Shift: "shiftKey"
	};
	function modifierStateGetter(keyArg) {
		var nativeEvent = this.nativeEvent;
		return nativeEvent.getModifierState ? nativeEvent.getModifierState(keyArg) : (keyArg = modifierKeyToProp[keyArg]) ? !!nativeEvent[keyArg] : !1;
	}
	function getEventModifierState() {
		return modifierStateGetter;
	}
	var SyntheticKeyboardEvent = createSyntheticEvent(assign({}, UIEventInterface, {
		key: function(nativeEvent) {
			if (nativeEvent.key) {
				var key = normalizeKey[nativeEvent.key] || nativeEvent.key;
				if ("Unidentified" !== key) return key;
			}
			return "keypress" === nativeEvent.type ? (nativeEvent = getEventCharCode(nativeEvent), 13 === nativeEvent ? "Enter" : String.fromCharCode(nativeEvent)) : "keydown" === nativeEvent.type || "keyup" === nativeEvent.type ? translateToKey[nativeEvent.keyCode] || "Unidentified" : "";
		},
		code: 0,
		location: 0,
		ctrlKey: 0,
		shiftKey: 0,
		altKey: 0,
		metaKey: 0,
		repeat: 0,
		locale: 0,
		getModifierState: getEventModifierState,
		charCode: function(event) {
			return "keypress" === event.type ? getEventCharCode(event) : 0;
		},
		keyCode: function(event) {
			return "keydown" === event.type || "keyup" === event.type ? event.keyCode : 0;
		},
		which: function(event) {
			return "keypress" === event.type ? getEventCharCode(event) : "keydown" === event.type || "keyup" === event.type ? event.keyCode : 0;
		}
	})), SyntheticPointerEvent = createSyntheticEvent(assign({}, MouseEventInterface, {
		pointerId: 0,
		width: 0,
		height: 0,
		pressure: 0,
		tangentialPressure: 0,
		tiltX: 0,
		tiltY: 0,
		twist: 0,
		pointerType: 0,
		isPrimary: 0
	})), SyntheticSubmitEvent = createSyntheticEvent(assign({}, EventInterface, { submitter: 0 })), SyntheticTouchEvent = createSyntheticEvent(assign({}, UIEventInterface, {
		touches: 0,
		targetTouches: 0,
		changedTouches: 0,
		altKey: 0,
		metaKey: 0,
		ctrlKey: 0,
		shiftKey: 0,
		getModifierState: getEventModifierState
	})), SyntheticTransitionEvent = createSyntheticEvent(assign({}, EventInterface, {
		propertyName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), SyntheticWheelEvent = createSyntheticEvent(assign({}, MouseEventInterface, {
		deltaX: function(event) {
			return "deltaX" in event ? event.deltaX : "wheelDeltaX" in event ? -event.wheelDeltaX : 0;
		},
		deltaY: function(event) {
			return "deltaY" in event ? event.deltaY : "wheelDeltaY" in event ? -event.wheelDeltaY : "wheelDelta" in event ? -event.wheelDelta : 0;
		},
		deltaZ: 0,
		deltaMode: 0
	})), SyntheticToggleEvent = createSyntheticEvent(assign({}, EventInterface, {
		newState: 0,
		oldState: 0,
		source: 0
	})), END_KEYCODES = [
		9,
		13,
		27,
		32
	], canUseCompositionEvent = canUseDOM && "CompositionEvent" in window, documentMode = null;
	canUseDOM && "documentMode" in document && (documentMode = document.documentMode);
	var canUseTextInputEvent = canUseDOM && "TextEvent" in window && !documentMode, useFallbackCompositionData = canUseDOM && (!canUseCompositionEvent || documentMode && 8 < documentMode && 11 >= documentMode), SPACEBAR_CHAR = String.fromCharCode(32), hasSpaceKeypress = !1;
	function isFallbackCompositionEnd(domEventName, nativeEvent) {
		switch (domEventName) {
			case "keyup": return -1 !== END_KEYCODES.indexOf(nativeEvent.keyCode);
			case "keydown": return 229 !== nativeEvent.keyCode;
			case "keypress":
			case "mousedown":
			case "focusout": return !0;
			default: return !1;
		}
	}
	function getDataFromCustomEvent(nativeEvent) {
		nativeEvent = nativeEvent.detail;
		return "object" === typeof nativeEvent && "data" in nativeEvent ? nativeEvent.data : null;
	}
	var isComposing = !1;
	function getNativeBeforeInputChars(domEventName, nativeEvent) {
		switch (domEventName) {
			case "compositionend": return getDataFromCustomEvent(nativeEvent);
			case "keypress":
				if (32 !== nativeEvent.which) return null;
				hasSpaceKeypress = !0;
				return SPACEBAR_CHAR;
			case "textInput": return domEventName = nativeEvent.data, domEventName === SPACEBAR_CHAR && hasSpaceKeypress ? null : domEventName;
			default: return null;
		}
	}
	function getFallbackBeforeInputChars(domEventName, nativeEvent) {
		if (isComposing) return "compositionend" === domEventName || !canUseCompositionEvent && isFallbackCompositionEnd(domEventName, nativeEvent) ? (domEventName = getData(), fallbackText = startText = root = null, isComposing = !1, domEventName) : null;
		switch (domEventName) {
			case "paste": return null;
			case "keypress":
				if (!(nativeEvent.ctrlKey || nativeEvent.altKey || nativeEvent.metaKey) || nativeEvent.ctrlKey && nativeEvent.altKey) {
					if (nativeEvent.char && 1 < nativeEvent.char.length) return nativeEvent.char;
					if (nativeEvent.which) return String.fromCharCode(nativeEvent.which);
				}
				return null;
			case "compositionend": return useFallbackCompositionData && "ko" !== nativeEvent.locale ? null : nativeEvent.data;
			default: return null;
		}
	}
	var supportedInputTypes = {
		color: !0,
		date: !0,
		datetime: !0,
		"datetime-local": !0,
		email: !0,
		month: !0,
		number: !0,
		password: !0,
		range: !0,
		search: !0,
		tel: !0,
		text: !0,
		time: !0,
		url: !0,
		week: !0
	};
	function isTextInputElement(elem) {
		var nodeName = elem && elem.nodeName && elem.nodeName.toLowerCase();
		return "input" === nodeName ? !!supportedInputTypes[elem.type] : "textarea" === nodeName ? !0 : !1;
	}
	function createAndAccumulateChangeEvent(dispatchQueue, inst, nativeEvent, target) {
		restoreTarget ? restoreQueue ? restoreQueue.push(target) : restoreQueue = [target] : restoreTarget = target;
		inst = accumulateTwoPhaseListeners(inst, "onChange");
		0 < inst.length && (nativeEvent = new SyntheticEvent("onChange", "change", null, nativeEvent, target), dispatchQueue.push({
			event: nativeEvent,
			listeners: inst
		}));
	}
	var activeElement$1 = null, activeElementInst$1 = null;
	function runEventInBatch(dispatchQueue) {
		processDispatchQueue(dispatchQueue, 0);
	}
	function getInstIfValueChanged(targetInst) {
		if (updateValueIfChanged(getNodeFromInstance(targetInst))) return targetInst;
	}
	function getTargetInstForChangeEvent(domEventName, targetInst) {
		if ("change" === domEventName) return targetInst;
	}
	var isInputEventSupported = !1;
	if (canUseDOM) {
		var JSCompiler_inline_result$jscomp$318;
		if (canUseDOM) {
			var isSupported$jscomp$inline_474 = "oninput" in document;
			if (!isSupported$jscomp$inline_474) {
				var element$jscomp$inline_475 = document.createElement("div");
				element$jscomp$inline_475.setAttribute("oninput", "return;");
				isSupported$jscomp$inline_474 = "function" === typeof element$jscomp$inline_475.oninput;
			}
			JSCompiler_inline_result$jscomp$318 = isSupported$jscomp$inline_474;
		} else JSCompiler_inline_result$jscomp$318 = !1;
		isInputEventSupported = JSCompiler_inline_result$jscomp$318 && (!document.documentMode || 9 < document.documentMode);
	}
	function stopWatchingForValueChange() {
		activeElement$1 && (activeElement$1.detachEvent("onpropertychange", handlePropertyChange), activeElementInst$1 = activeElement$1 = null);
	}
	function handlePropertyChange(nativeEvent) {
		if ("value" === nativeEvent.propertyName && getInstIfValueChanged(activeElementInst$1)) {
			var dispatchQueue = [];
			createAndAccumulateChangeEvent(dispatchQueue, activeElementInst$1, nativeEvent, getEventTarget(nativeEvent));
			batchedUpdates$1(runEventInBatch, dispatchQueue);
		}
	}
	function handleEventsForInputEventPolyfill(domEventName, target, targetInst) {
		"focusin" === domEventName ? (stopWatchingForValueChange(), activeElement$1 = target, activeElementInst$1 = targetInst, activeElement$1.attachEvent("onpropertychange", handlePropertyChange)) : "focusout" === domEventName && stopWatchingForValueChange();
	}
	function getTargetInstForInputEventPolyfill(domEventName) {
		if ("selectionchange" === domEventName || "keyup" === domEventName || "keydown" === domEventName) return getInstIfValueChanged(activeElementInst$1);
	}
	function getTargetInstForClickEvent(domEventName, targetInst) {
		if ("click" === domEventName) return getInstIfValueChanged(targetInst);
	}
	function getTargetInstForInputOrChangeEvent(domEventName, targetInst) {
		if ("input" === domEventName || "change" === domEventName) return getInstIfValueChanged(targetInst);
	}
	function is(x, y) {
		return x === y && (0 !== x || 1 / x === 1 / y) || x !== x && y !== y;
	}
	var objectIs = "function" === typeof Object.is ? Object.is : is;
	function shallowEqual(objA, objB) {
		if (objectIs(objA, objB)) return !0;
		if ("object" !== typeof objA || null === objA || "object" !== typeof objB || null === objB) return !1;
		var keysA = Object.keys(objA), keysB = Object.keys(objB);
		if (keysA.length !== keysB.length) return !1;
		for (keysB = 0; keysB < keysA.length; keysB++) {
			var currentKey = keysA[keysB];
			if (!hasOwnProperty.call(objB, currentKey) || !objectIs(objA[currentKey], objB[currentKey])) return !1;
		}
		return !0;
	}
	function getActiveElement(doc) {
		doc = doc || ("undefined" !== typeof document ? document : void 0);
		if ("undefined" === typeof doc) return null;
		try {
			return doc.activeElement || doc.body;
		} catch (e$20) {
			return doc.body;
		}
	}
	function getLeafNode(node) {
		for (; node && node.firstChild;) node = node.firstChild;
		return node;
	}
	function getNodeForCharacterOffset(root, offset) {
		var node = getLeafNode(root);
		root = 0;
		for (var nodeEnd; node;) {
			if (3 === node.nodeType) {
				nodeEnd = root + node.textContent.length;
				if (root <= offset && nodeEnd >= offset) return {
					node,
					offset: offset - root
				};
				root = nodeEnd;
			}
			a: {
				for (; node;) {
					if (node.nextSibling) {
						node = node.nextSibling;
						break a;
					}
					node = node.parentNode;
				}
				node = void 0;
			}
			node = getLeafNode(node);
		}
	}
	function containsNode(outerNode, innerNode) {
		return outerNode && innerNode ? outerNode === innerNode ? !0 : outerNode && 3 === outerNode.nodeType ? !1 : innerNode && 3 === innerNode.nodeType ? containsNode(outerNode, innerNode.parentNode) : "contains" in outerNode ? outerNode.contains(innerNode) : outerNode.compareDocumentPosition ? !!(outerNode.compareDocumentPosition(innerNode) & 16) : !1 : !1;
	}
	function getActiveElementDeep(containerInfo) {
		containerInfo = null != containerInfo && null != containerInfo.ownerDocument && null != containerInfo.ownerDocument.defaultView ? containerInfo.ownerDocument.defaultView : window;
		for (var element = getActiveElement(containerInfo.document); element instanceof containerInfo.HTMLIFrameElement;) {
			try {
				var JSCompiler_inline_result = "string" === typeof element.contentWindow.location.href;
			} catch (err) {
				JSCompiler_inline_result = !1;
			}
			if (JSCompiler_inline_result) containerInfo = element.contentWindow;
			else break;
			element = getActiveElement(containerInfo.document);
		}
		return element;
	}
	function hasSelectionCapabilities(elem) {
		var nodeName = elem && elem.nodeName && elem.nodeName.toLowerCase();
		return nodeName && ("input" === nodeName && ("text" === elem.type || "search" === elem.type || "tel" === elem.type || "url" === elem.type || "password" === elem.type) || "textarea" === nodeName || "true" === elem.contentEditable);
	}
	var skipSelectionChangeEvent = canUseDOM && "documentMode" in document && 11 >= document.documentMode, activeElement = null, activeElementInst = null, lastSelection = null, mouseDown = !1;
	function constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget) {
		var doc = nativeEventTarget.window === nativeEventTarget ? nativeEventTarget.document : 9 === nativeEventTarget.nodeType ? nativeEventTarget : nativeEventTarget.ownerDocument;
		mouseDown || null == activeElement || activeElement !== getActiveElement(doc) || (doc = activeElement, "selectionStart" in doc && hasSelectionCapabilities(doc) ? doc = {
			start: doc.selectionStart,
			end: doc.selectionEnd
		} : (doc = (doc.ownerDocument && doc.ownerDocument.defaultView || window).getSelection(), doc = {
			anchorNode: doc.anchorNode,
			anchorOffset: doc.anchorOffset,
			focusNode: doc.focusNode,
			focusOffset: doc.focusOffset
		}), lastSelection && shallowEqual(lastSelection, doc) || (lastSelection = doc, doc = accumulateTwoPhaseListeners(activeElementInst, "onSelect"), 0 < doc.length && (nativeEvent = new SyntheticEvent("onSelect", "select", null, nativeEvent, nativeEventTarget), dispatchQueue.push({
			event: nativeEvent,
			listeners: doc
		}), nativeEvent.target = activeElement)));
	}
	function makePrefixMap(styleProp, eventName) {
		var prefixes = {};
		prefixes[styleProp.toLowerCase()] = eventName.toLowerCase();
		prefixes["Webkit" + styleProp] = "webkit" + eventName;
		prefixes["Moz" + styleProp] = "moz" + eventName;
		return prefixes;
	}
	var vendorPrefixes = {
		animationend: makePrefixMap("Animation", "AnimationEnd"),
		animationiteration: makePrefixMap("Animation", "AnimationIteration"),
		animationstart: makePrefixMap("Animation", "AnimationStart"),
		transitionrun: makePrefixMap("Transition", "TransitionRun"),
		transitionstart: makePrefixMap("Transition", "TransitionStart"),
		transitioncancel: makePrefixMap("Transition", "TransitionCancel"),
		transitionend: makePrefixMap("Transition", "TransitionEnd")
	}, prefixedEventNames = {}, style = {};
	canUseDOM && (style = document.createElement("div").style, "AnimationEvent" in window || (delete vendorPrefixes.animationend.animation, delete vendorPrefixes.animationiteration.animation, delete vendorPrefixes.animationstart.animation), "TransitionEvent" in window || delete vendorPrefixes.transitionend.transition);
	function getVendorPrefixedEventName(eventName) {
		if (prefixedEventNames[eventName]) return prefixedEventNames[eventName];
		if (!vendorPrefixes[eventName]) return eventName;
		var prefixMap = vendorPrefixes[eventName], styleProp;
		for (styleProp in prefixMap) if (prefixMap.hasOwnProperty(styleProp) && styleProp in style) return prefixedEventNames[eventName] = prefixMap[styleProp];
		return eventName;
	}
	var ANIMATION_END = getVendorPrefixedEventName("animationend"), ANIMATION_ITERATION = getVendorPrefixedEventName("animationiteration"), ANIMATION_START = getVendorPrefixedEventName("animationstart"), TRANSITION_RUN = getVendorPrefixedEventName("transitionrun"), TRANSITION_START = getVendorPrefixedEventName("transitionstart"), TRANSITION_CANCEL = getVendorPrefixedEventName("transitioncancel"), TRANSITION_END = getVendorPrefixedEventName("transitionend"), topLevelEventsToReactNames = /* @__PURE__ */ new Map(), simpleEventPluginEvents = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
	simpleEventPluginEvents.push("scrollEnd");
	function registerSimpleEvent(domEventName, reactName) {
		topLevelEventsToReactNames.set(domEventName, reactName);
		registerTwoPhaseEvent(reactName, [domEventName]);
	}
	var globalClientIdCounter$1 = 0;
	function getViewTransitionName(props, instance) {
		if (null != props.name && "auto" !== props.name) return props.name;
		if (null !== instance.autoName) return instance.autoName;
		props = pendingEffectsRoot.identifierPrefix;
		var globalClientId = globalClientIdCounter$1++;
		props = "_" + props + "t_" + globalClientId.toString(32) + "_";
		return instance.autoName = props;
	}
	function getClassNameByType(classByType) {
		if (null == classByType || "string" === typeof classByType) return classByType;
		var className = null, activeTypes = pendingTransitionTypes;
		if (null !== activeTypes) for (var i = 0; i < activeTypes.length; i++) {
			var match = classByType[activeTypes[i]];
			if (null != match) {
				if ("none" === match) return "none";
				className = null == className ? match : className + (" " + match);
			}
		}
		return null == className ? classByType.default : className;
	}
	function getViewTransitionClassName(defaultClass, eventClass) {
		defaultClass = getClassNameByType(defaultClass);
		eventClass = getClassNameByType(eventClass);
		return null == eventClass ? "auto" === defaultClass ? null : defaultClass : "auto" === eventClass ? null : eventClass;
	}
	var reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
		if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
			var event = new window.ErrorEvent("error", {
				bubbles: !0,
				cancelable: !0,
				message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
				error
			});
			if (!window.dispatchEvent(event)) return;
		} else if ("object" === typeof process && "function" === typeof process.emit) {
			process.emit("uncaughtException", error);
			return;
		}
		console.error(error);
	}, concurrentQueues = [], concurrentQueuesIndex = 0, concurrentlyUpdatedLanes = 0;
	function finishQueueingConcurrentUpdates() {
		for (var endIndex = concurrentQueuesIndex, i = concurrentlyUpdatedLanes = concurrentQueuesIndex = 0; i < endIndex;) {
			var fiber = concurrentQueues[i];
			concurrentQueues[i++] = null;
			var queue = concurrentQueues[i];
			concurrentQueues[i++] = null;
			var update = concurrentQueues[i];
			concurrentQueues[i++] = null;
			var lane = concurrentQueues[i];
			concurrentQueues[i++] = null;
			if (null !== queue && null !== update) {
				var pending = queue.pending;
				null === pending ? update.next = update : (update.next = pending.next, pending.next = update);
				queue.pending = update;
			}
			0 !== lane && markUpdateLaneFromFiberToRoot(fiber, update, lane);
		}
	}
	function enqueueUpdate$1(fiber, queue, update, lane) {
		concurrentQueues[concurrentQueuesIndex++] = fiber;
		concurrentQueues[concurrentQueuesIndex++] = queue;
		concurrentQueues[concurrentQueuesIndex++] = update;
		concurrentQueues[concurrentQueuesIndex++] = lane;
		concurrentlyUpdatedLanes |= lane;
		fiber.lanes |= lane;
		fiber = fiber.alternate;
		null !== fiber && (fiber.lanes |= lane);
	}
	function enqueueConcurrentHookUpdate(fiber, queue, update, lane) {
		enqueueUpdate$1(fiber, queue, update, lane);
		return getRootForUpdatedFiber(fiber);
	}
	function enqueueConcurrentRenderForLane(fiber, lane) {
		enqueueUpdate$1(fiber, null, null, lane);
		return getRootForUpdatedFiber(fiber);
	}
	function markUpdateLaneFromFiberToRoot(sourceFiber, update, lane) {
		sourceFiber.lanes |= lane;
		var alternate = sourceFiber.alternate;
		null !== alternate && (alternate.lanes |= lane);
		for (var isHidden = !1, parent = sourceFiber.return; null !== parent;) parent.childLanes |= lane, alternate = parent.alternate, null !== alternate && (alternate.childLanes |= lane), 22 === parent.tag && (sourceFiber = parent.stateNode, null === sourceFiber || sourceFiber._visibility & 1 || (isHidden = !0)), sourceFiber = parent, parent = parent.return;
		return 3 === sourceFiber.tag ? (parent = sourceFiber.stateNode, isHidden && null !== update && (isHidden = 31 - clz32(lane), sourceFiber = parent.hiddenUpdates, alternate = sourceFiber[isHidden], null === alternate ? sourceFiber[isHidden] = [update] : alternate.push(update), update.lane = lane | 536870912), parent) : null;
	}
	function getRootForUpdatedFiber(sourceFiber) {
		if (50 < nestedUpdateCount) throw nestedUpdateCount = 0, rootWithNestedUpdates = null, Error(formatProdErrorMessage(185));
		for (var parent = sourceFiber.return; null !== parent;) sourceFiber = parent, parent = sourceFiber.return;
		return 3 === sourceFiber.tag ? sourceFiber.stateNode : null;
	}
	var emptyContextObject = {};
	function FiberNode(tag, pendingProps, key, mode) {
		this.tag = tag;
		this.key = key;
		this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null;
		this.index = 0;
		this.refCleanup = this.ref = null;
		this.pendingProps = pendingProps;
		this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null;
		this.mode = mode;
		this.subtreeFlags = this.flags = 0;
		this.deletions = null;
		this.childLanes = this.lanes = 0;
		this.alternate = null;
	}
	function createFiberImplClass(tag, pendingProps, key, mode) {
		return new FiberNode(tag, pendingProps, key, mode);
	}
	function shouldConstruct(Component) {
		Component = Component.prototype;
		return !(!Component || !Component.isReactComponent);
	}
	function createWorkInProgress(current, pendingProps) {
		var workInProgress = current.alternate;
		null === workInProgress ? (workInProgress = createFiberImplClass(current.tag, pendingProps, current.key, current.mode), workInProgress.elementType = current.elementType, workInProgress.type = current.type, workInProgress.stateNode = current.stateNode, workInProgress.alternate = current, current.alternate = workInProgress) : (workInProgress.pendingProps = pendingProps, workInProgress.type = current.type, workInProgress.flags = 0, workInProgress.subtreeFlags = 0, workInProgress.deletions = null);
		workInProgress.flags = current.flags & 0x47f00000;
		workInProgress.childLanes = current.childLanes;
		workInProgress.lanes = current.lanes;
		workInProgress.child = current.child;
		workInProgress.memoizedProps = current.memoizedProps;
		workInProgress.memoizedState = current.memoizedState;
		workInProgress.updateQueue = current.updateQueue;
		pendingProps = current.dependencies;
		workInProgress.dependencies = null === pendingProps ? null : {
			lanes: pendingProps.lanes,
			firstContext: pendingProps.firstContext
		};
		workInProgress.sibling = current.sibling;
		workInProgress.index = current.index;
		workInProgress.ref = current.ref;
		workInProgress.refCleanup = current.refCleanup;
		return workInProgress;
	}
	function resetWorkInProgress(workInProgress, renderLanes) {
		workInProgress.flags &= 0x47f00002;
		var current = workInProgress.alternate;
		null === current ? (workInProgress.childLanes = 0, workInProgress.lanes = renderLanes, workInProgress.child = null, workInProgress.subtreeFlags = 0, workInProgress.memoizedProps = null, workInProgress.memoizedState = null, workInProgress.updateQueue = null, workInProgress.dependencies = null, workInProgress.stateNode = null) : (workInProgress.childLanes = current.childLanes, workInProgress.lanes = current.lanes, workInProgress.child = current.child, workInProgress.subtreeFlags = 0, workInProgress.deletions = null, workInProgress.memoizedProps = current.memoizedProps, workInProgress.memoizedState = current.memoizedState, workInProgress.updateQueue = current.updateQueue, workInProgress.type = current.type, renderLanes = current.dependencies, workInProgress.dependencies = null === renderLanes ? null : {
			lanes: renderLanes.lanes,
			firstContext: renderLanes.firstContext
		});
		return workInProgress;
	}
	function createFiberFromTypeAndProps(type, key, pendingProps, owner, mode, lanes) {
		var fiberTag = 0;
		owner = type;
		if ("function" === typeof owner) shouldConstruct(owner) && (fiberTag = 1);
		else if ("string" === typeof owner) fiberTag = isHostHoistableType(type, pendingProps, contextStackCursor.current) ? 26 : "html" === type || "head" === type || "body" === type ? 27 : 5;
		else a: switch (owner) {
			case REACT_ACTIVITY_TYPE: return type = createFiberImplClass(31, pendingProps, key, mode), type.elementType = REACT_ACTIVITY_TYPE, type.lanes = lanes, type;
			case REACT_FRAGMENT_TYPE: return createFiberFromFragment(pendingProps.children, mode, lanes, key);
			case REACT_STRICT_MODE_TYPE:
				fiberTag = 8;
				mode |= 24;
				break;
			case REACT_PROFILER_TYPE: return type = createFiberImplClass(12, pendingProps, key, mode | 2), type.elementType = REACT_PROFILER_TYPE, type.lanes = lanes, type;
			case REACT_SUSPENSE_TYPE: return type = createFiberImplClass(13, pendingProps, key, mode), type.elementType = REACT_SUSPENSE_TYPE, type.lanes = lanes, type;
			case REACT_SUSPENSE_LIST_TYPE: return type = createFiberImplClass(19, pendingProps, key, mode), type.elementType = REACT_SUSPENSE_LIST_TYPE, type.lanes = lanes, type;
			case REACT_LEGACY_HIDDEN_TYPE:
			case REACT_VIEW_TRANSITION_TYPE: return type = mode | 32, type = createFiberImplClass(30, pendingProps, key, type), type.elementType = REACT_VIEW_TRANSITION_TYPE, type.lanes = lanes, type.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}, type;
			default:
				if ("object" === typeof owner && null !== owner) switch (owner.$$typeof) {
					case REACT_CONTEXT_TYPE:
						fiberTag = 10;
						break a;
					case REACT_CONSUMER_TYPE:
						fiberTag = 9;
						break a;
					case REACT_FORWARD_REF_TYPE:
						fiberTag = 11;
						break a;
					case REACT_MEMO_TYPE:
						fiberTag = 14;
						break a;
					case REACT_LAZY_TYPE:
						fiberTag = 16;
						owner = null;
						break a;
				}
				fiberTag = 29;
				pendingProps = Error(formatProdErrorMessage(130, null === type ? "null" : typeof type, ""));
				owner = null;
		}
		key = createFiberImplClass(fiberTag, pendingProps, key, mode);
		key.elementType = type;
		key.type = owner;
		key.lanes = lanes;
		return key;
	}
	function createFiberFromFragment(elements, mode, lanes, key) {
		elements = createFiberImplClass(7, elements, key, mode);
		elements.lanes = lanes;
		return elements;
	}
	function createFiberFromText(content, mode, lanes) {
		content = createFiberImplClass(6, content, null, mode);
		content.lanes = lanes;
		return content;
	}
	function createFiberFromDehydratedFragment(dehydratedNode) {
		var fiber = createFiberImplClass(18, null, null, 0);
		fiber.stateNode = dehydratedNode;
		return fiber;
	}
	function createFiberFromPortal(portal, mode, lanes) {
		mode = createFiberImplClass(4, null !== portal.children ? portal.children : [], portal.key, mode);
		mode.lanes = lanes;
		mode.stateNode = {
			containerInfo: portal.containerInfo,
			pendingChildren: null,
			implementation: portal.implementation
		};
		return mode;
	}
	var CapturedStacks = /* @__PURE__ */ new WeakMap();
	function createCapturedValueAtFiber(value, source) {
		if ("object" === typeof value && null !== value) {
			var existing = CapturedStacks.get(value);
			if (void 0 !== existing) return existing;
			source = {
				value,
				source,
				stack: getStackByFiberInDevAndProd(source)
			};
			CapturedStacks.set(value, source);
			return source;
		}
		return {
			value,
			source,
			stack: getStackByFiberInDevAndProd(source)
		};
	}
	var forkStack = [], forkStackIndex = 0, treeForkProvider = null, treeForkCount = 0, idStack = [], idStackIndex = 0, treeContextProvider = null, treeContextId = 1, treeContextOverflow = "";
	function pushTreeFork(workInProgress, totalChildren) {
		forkStack[forkStackIndex++] = treeForkCount;
		forkStack[forkStackIndex++] = treeForkProvider;
		treeForkProvider = workInProgress;
		treeForkCount = totalChildren;
	}
	function pushTreeId(workInProgress, totalChildren, index) {
		idStack[idStackIndex++] = treeContextId;
		idStack[idStackIndex++] = treeContextOverflow;
		idStack[idStackIndex++] = treeContextProvider;
		treeContextProvider = workInProgress;
		var baseIdWithLeadingBit = treeContextId;
		workInProgress = treeContextOverflow;
		var baseLength = 32 - clz32(baseIdWithLeadingBit) - 1;
		baseIdWithLeadingBit &= ~(1 << baseLength);
		index += 1;
		var length = 32 - clz32(totalChildren) + baseLength;
		if (30 < length) {
			var numberOfOverflowBits = baseLength - baseLength % 5;
			length = (baseIdWithLeadingBit & (1 << numberOfOverflowBits) - 1).toString(32);
			baseIdWithLeadingBit >>= numberOfOverflowBits;
			baseLength -= numberOfOverflowBits;
			treeContextId = 1 << 32 - clz32(totalChildren) + baseLength | index << baseLength | baseIdWithLeadingBit;
			treeContextOverflow = length + workInProgress;
		} else treeContextId = 1 << length | index << baseLength | baseIdWithLeadingBit, treeContextOverflow = workInProgress;
	}
	function pushMaterializedTreeId(workInProgress) {
		null !== workInProgress.return && (pushTreeFork(workInProgress, 1), pushTreeId(workInProgress, 1, 0));
	}
	function popTreeContext(workInProgress) {
		for (; workInProgress === treeForkProvider;) treeForkProvider = forkStack[--forkStackIndex], forkStack[forkStackIndex] = null, treeForkCount = forkStack[--forkStackIndex], forkStack[forkStackIndex] = null;
		for (; workInProgress === treeContextProvider;) treeContextProvider = idStack[--idStackIndex], idStack[idStackIndex] = null, treeContextOverflow = idStack[--idStackIndex], idStack[idStackIndex] = null, treeContextId = idStack[--idStackIndex], idStack[idStackIndex] = null;
	}
	function restoreSuspendedTreeContext(workInProgress, suspendedContext) {
		idStack[idStackIndex++] = treeContextId;
		idStack[idStackIndex++] = treeContextOverflow;
		idStack[idStackIndex++] = treeContextProvider;
		treeContextId = suspendedContext.id;
		treeContextOverflow = suspendedContext.overflow;
		treeContextProvider = workInProgress;
	}
	var hydrationParentFiber = null, nextHydratableInstance = null, isHydrating = !1, hydrationErrors = null, rootOrSingletonContext = !1, HydrationMismatchException = Error(formatProdErrorMessage(519));
	function throwOnHydrationMismatch(fiber) {
		queueHydrationError(createCapturedValueAtFiber(Error(formatProdErrorMessage(418, 1 < arguments.length && void 0 !== arguments[1] && arguments[1] ? "text" : "HTML", "")), fiber));
		throw HydrationMismatchException;
	}
	function prepareToHydrateHostInstance(fiber) {
		var instance = fiber.stateNode, type = fiber.type, props = fiber.memoizedProps;
		instance[internalInstanceKey] = fiber;
		instance[internalPropsKey] = props;
		switch (type) {
			case "dialog":
				listenToNonDelegatedEvent("cancel", instance);
				listenToNonDelegatedEvent("close", instance);
				break;
			case "iframe":
			case "object":
			case "embed":
				listenToNonDelegatedEvent("load", instance);
				break;
			case "video":
			case "audio":
				for (type = 0; type < mediaEventTypes.length; type++) listenToNonDelegatedEvent(mediaEventTypes[type], instance);
				break;
			case "source":
				listenToNonDelegatedEvent("error", instance);
				break;
			case "img":
			case "image":
			case "link":
				listenToNonDelegatedEvent("error", instance);
				listenToNonDelegatedEvent("load", instance);
				break;
			case "details":
				listenToNonDelegatedEvent("toggle", instance);
				break;
			case "input":
				listenToNonDelegatedEvent("invalid", instance);
				initInput(instance, props.value, props.defaultValue, props.checked, props.defaultChecked, props.type, props.name, !0);
				break;
			case "select":
				listenToNonDelegatedEvent("invalid", instance);
				break;
			case "textarea": listenToNonDelegatedEvent("invalid", instance), initTextarea(instance, props.value, props.defaultValue, props.children);
		}
		type = props.children;
		"string" !== typeof type && "number" !== typeof type && "bigint" !== typeof type || instance.textContent === "" + type || !0 === props.suppressHydrationWarning || checkForUnmatchedText(instance.textContent, type) ? (null != props.popover && (listenToNonDelegatedEvent("beforetoggle", instance), listenToNonDelegatedEvent("toggle", instance)), null != props.onScroll && listenToNonDelegatedEvent("scroll", instance), null != props.onScrollEnd && listenToNonDelegatedEvent("scrollend", instance), null != props.onClick && (instance.onclick = noop$1), instance = !0) : instance = !1;
		instance || throwOnHydrationMismatch(fiber, !0);
	}
	function popToNextHostParent(fiber) {
		for (hydrationParentFiber = fiber.return; hydrationParentFiber;) switch (hydrationParentFiber.tag) {
			case 5:
			case 31:
			case 13:
				rootOrSingletonContext = !1;
				return;
			case 27:
			case 3:
				rootOrSingletonContext = !0;
				return;
			default: hydrationParentFiber = hydrationParentFiber.return;
		}
	}
	function popHydrationState(fiber) {
		if (fiber !== hydrationParentFiber) return !1;
		if (!isHydrating) return popToNextHostParent(fiber), isHydrating = !0, !1;
		var tag = fiber.tag, JSCompiler_temp;
		if (JSCompiler_temp = 3 !== tag && 27 !== tag) {
			if (JSCompiler_temp = 5 === tag) JSCompiler_temp = fiber.type, JSCompiler_temp = !("form" !== JSCompiler_temp && "button" !== JSCompiler_temp) || shouldSetTextContent(fiber.type, fiber.memoizedProps);
			JSCompiler_temp = !JSCompiler_temp;
		}
		JSCompiler_temp && nextHydratableInstance && throwOnHydrationMismatch(fiber);
		popToNextHostParent(fiber);
		if (13 === tag) {
			fiber = fiber.memoizedState;
			fiber = null !== fiber ? fiber.dehydrated : null;
			if (!fiber) throw Error(formatProdErrorMessage(317));
			nextHydratableInstance = getNextHydratableInstanceAfterHydrationBoundary(fiber);
		} else if (31 === tag) {
			fiber = fiber.memoizedState;
			fiber = null !== fiber ? fiber.dehydrated : null;
			if (!fiber) throw Error(formatProdErrorMessage(317));
			nextHydratableInstance = getNextHydratableInstanceAfterHydrationBoundary(fiber);
		} else 27 === tag ? (tag = nextHydratableInstance, isSingletonScope(fiber.type) ? (fiber = previousHydratableOnEnteringScopedSingleton, previousHydratableOnEnteringScopedSingleton = null, nextHydratableInstance = fiber) : nextHydratableInstance = tag) : nextHydratableInstance = hydrationParentFiber ? getNextHydratable(fiber.stateNode.nextSibling) : null;
		return !0;
	}
	function resetHydrationState() {
		nextHydratableInstance = hydrationParentFiber = null;
		isHydrating = !1;
	}
	function upgradeHydrationErrorsToRecoverable() {
		var queuedErrors = hydrationErrors;
		null !== queuedErrors && (null === workInProgressRootRecoverableErrors ? workInProgressRootRecoverableErrors = queuedErrors : workInProgressRootRecoverableErrors.push.apply(workInProgressRootRecoverableErrors, queuedErrors), hydrationErrors = null);
		return queuedErrors;
	}
	function queueHydrationError(error) {
		null === hydrationErrors ? hydrationErrors = [error] : hydrationErrors.push(error);
	}
	var valueCursor = createCursor(null), currentlyRenderingFiber$1 = null, lastContextDependency = null;
	function pushProvider(providerFiber, context, nextValue) {
		push(valueCursor, context._currentValue);
		context._currentValue = nextValue;
	}
	function popProvider(context) {
		context._currentValue = valueCursor.current;
		pop(valueCursor);
	}
	function scheduleContextWorkOnParentPath(parent, renderLanes, propagationRoot) {
		for (; null !== parent;) {
			var alternate = parent.alternate;
			(parent.childLanes & renderLanes) !== renderLanes ? (parent.childLanes |= renderLanes, null !== alternate && (alternate.childLanes |= renderLanes)) : null !== alternate && (alternate.childLanes & renderLanes) !== renderLanes && (alternate.childLanes |= renderLanes);
			if (parent === propagationRoot) break;
			parent = parent.return;
		}
	}
	function propagateContextChanges(workInProgress, contexts, renderLanes, forcePropagateEntireTree) {
		var fiber = workInProgress.child;
		null !== fiber && (fiber.return = workInProgress);
		for (; null !== fiber;) {
			var list = fiber.dependencies;
			if (null !== list) {
				var nextFiber = fiber.child;
				list = list.firstContext;
				a: for (; null !== list;) {
					var dependency = list;
					list = fiber;
					for (var i = 0; i < contexts.length; i++) if (dependency.context === contexts[i]) {
						list.lanes |= renderLanes;
						dependency = list.alternate;
						null !== dependency && (dependency.lanes |= renderLanes);
						scheduleContextWorkOnParentPath(list.return, renderLanes, workInProgress);
						forcePropagateEntireTree || (nextFiber = null);
						break a;
					}
					list = dependency.next;
				}
			} else if (18 === fiber.tag) {
				nextFiber = fiber.return;
				if (null === nextFiber) throw Error(formatProdErrorMessage(341));
				nextFiber.lanes |= renderLanes;
				list = nextFiber.alternate;
				null !== list && (list.lanes |= renderLanes);
				scheduleContextWorkOnParentPath(nextFiber, renderLanes, workInProgress);
				nextFiber = null;
			} else 13 === fiber.tag && null !== fiber.memoizedState && null === fiber.memoizedState.dehydrated ? (fiber.lanes |= renderLanes, nextFiber = fiber.alternate, null !== nextFiber && (nextFiber.lanes |= renderLanes), scheduleContextWorkOnParentPath(fiber.return, renderLanes, workInProgress), nextFiber = fiber.child, nextFiber = null !== nextFiber ? nextFiber.sibling : null) : nextFiber = fiber.child;
			if (null !== nextFiber) nextFiber.return = fiber;
			else for (nextFiber = fiber; null !== nextFiber;) {
				if (nextFiber === workInProgress) {
					nextFiber = null;
					break;
				}
				fiber = nextFiber.sibling;
				if (null !== fiber) {
					fiber.return = nextFiber.return;
					nextFiber = fiber;
					break;
				}
				nextFiber = nextFiber.return;
			}
			fiber = nextFiber;
		}
	}
	function propagateParentContextChanges(current, workInProgress, renderLanes, forcePropagateEntireTree) {
		current = null;
		for (var parent = workInProgress, isInsidePropagationBailout = !1; null !== parent;) {
			if (!isInsidePropagationBailout) {
				if (0 !== (parent.flags & 524288)) isInsidePropagationBailout = !0;
				else if (0 !== (parent.flags & 262144)) break;
			}
			if (10 === parent.tag) {
				var currentParent = parent.alternate;
				if (null === currentParent) throw Error(formatProdErrorMessage(387));
				currentParent = currentParent.memoizedProps;
				if (null !== currentParent) {
					var context = parent.type;
					objectIs(parent.pendingProps.value, currentParent.value) || (null !== current ? current.push(context) : current = [context]);
				}
			} else if (parent === hostTransitionProviderCursor.current) {
				currentParent = parent.alternate;
				if (null === currentParent) throw Error(formatProdErrorMessage(387));
				currentParent.memoizedState.memoizedState !== parent.memoizedState.memoizedState && (null !== current ? current.push(HostTransitionContext) : current = [HostTransitionContext]);
			}
			parent = parent.return;
		}
		null !== current && propagateContextChanges(workInProgress, current, renderLanes, forcePropagateEntireTree);
		workInProgress.flags |= 262144;
		return null !== current;
	}
	function checkIfContextChanged(currentDependencies) {
		for (currentDependencies = currentDependencies.firstContext; null !== currentDependencies;) {
			if (!objectIs(currentDependencies.context._currentValue, currentDependencies.memoizedValue)) return !0;
			currentDependencies = currentDependencies.next;
		}
		return !1;
	}
	function prepareToReadContext(workInProgress) {
		currentlyRenderingFiber$1 = workInProgress;
		lastContextDependency = null;
		workInProgress = workInProgress.dependencies;
		null !== workInProgress && (workInProgress.firstContext = null);
	}
	function readContext(context) {
		return readContextForConsumer(currentlyRenderingFiber$1, context);
	}
	function readContextDuringReconciliation(consumer, context) {
		null === currentlyRenderingFiber$1 && prepareToReadContext(consumer);
		return readContextForConsumer(consumer, context);
	}
	function readContextForConsumer(consumer, context) {
		var value = context._currentValue;
		context = {
			context,
			memoizedValue: value,
			next: null
		};
		if (null === lastContextDependency) {
			if (null === consumer) throw Error(formatProdErrorMessage(308));
			lastContextDependency = context;
			consumer.dependencies = {
				lanes: 0,
				firstContext: context
			};
			consumer.flags |= 524288;
		} else lastContextDependency = lastContextDependency.next = context;
		return value;
	}
	var AbortControllerLocal = "undefined" !== typeof AbortController ? AbortController : function() {
		var listeners = [], signal = this.signal = {
			aborted: !1,
			addEventListener: function(type, listener) {
				listeners.push(listener);
			}
		};
		this.abort = function() {
			signal.aborted = !0;
			listeners.forEach(function(listener) {
				return listener();
			});
		};
	}, scheduleCallback$2 = Scheduler.unstable_scheduleCallback, NormalPriority = Scheduler.unstable_NormalPriority, CacheContext = {
		$$typeof: REACT_CONTEXT_TYPE,
		Consumer: null,
		Provider: null,
		_currentValue: null,
		_currentValue2: null,
		_threadCount: 0
	};
	function createCache() {
		return {
			controller: new AbortControllerLocal(),
			data: /* @__PURE__ */ new Map(),
			refCount: 0
		};
	}
	function releaseCache(cache) {
		cache.refCount--;
		0 === cache.refCount && scheduleCallback$2(NormalPriority, function() {
			cache.controller.abort();
		});
	}
	function queueTransitionTypes(root, transitionTypes) {
		if (0 !== (root.pendingLanes & 4194048)) {
			var queued = root.transitionTypes;
			null === queued && (queued = root.transitionTypes = []);
			for (root = 0; root < transitionTypes.length; root++) {
				var transitionType = transitionTypes[root];
				-1 === queued.indexOf(transitionType) && queued.push(transitionType);
			}
		}
	}
	var entangledTransitionTypes = null;
	function claimQueuedTransitionTypes(root) {
		var claimed = root.transitionTypes;
		root.transitionTypes = null;
		return claimed;
	}
	var currentEntangledListeners = null, currentEntangledPendingCount = 0, currentEntangledLane = 0, currentEntangledActionThenable = null;
	function entangleAsyncAction(transition, thenable) {
		if (null === currentEntangledListeners) {
			var entangledListeners = currentEntangledListeners = [];
			currentEntangledPendingCount = 0;
			currentEntangledLane = requestTransitionLane();
			currentEntangledActionThenable = {
				status: "pending",
				value: void 0,
				then: function(resolve) {
					entangledListeners.push(resolve);
				}
			};
		}
		currentEntangledPendingCount++;
		thenable.then(pingEngtangledActionScope, pingEngtangledActionScope);
		return thenable;
	}
	function pingEngtangledActionScope() {
		if (0 === --currentEntangledPendingCount && (entangledTransitionTypes = null, null !== currentEntangledListeners)) {
			null !== currentEntangledActionThenable && (currentEntangledActionThenable.status = "fulfilled");
			var listeners = currentEntangledListeners;
			currentEntangledListeners = null;
			currentEntangledLane = 0;
			currentEntangledActionThenable = null;
			for (var i = 0; i < listeners.length; i++) (0, listeners[i])();
		}
	}
	function chainThenableValue(thenable, result) {
		var listeners = [], thenableWithOverride = {
			status: "pending",
			value: null,
			reason: null,
			then: function(resolve) {
				listeners.push(resolve);
			}
		};
		thenable.then(function() {
			thenableWithOverride.status = "fulfilled";
			thenableWithOverride.value = result;
			for (var i = 0; i < listeners.length; i++) (0, listeners[i])(result);
		}, function(error) {
			thenableWithOverride.status = "rejected";
			thenableWithOverride.reason = error;
			for (error = 0; error < listeners.length; error++) (0, listeners[error])(void 0);
		});
		return thenableWithOverride;
	}
	var prevOnStartTransitionFinish = ReactSharedInternals.S;
	ReactSharedInternals.S = function(transition, returnValue) {
		globalMostRecentTransitionTime = now();
		"object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && entangleAsyncAction(transition, returnValue);
		if (null !== entangledTransitionTypes) for (var root$28 = firstScheduledRoot; null !== root$28;) queueTransitionTypes(root$28, entangledTransitionTypes), root$28 = root$28.next;
		root$28 = transition.types;
		if (null !== root$28) {
			for (var root$29 = firstScheduledRoot; null !== root$29;) queueTransitionTypes(root$29, root$28), root$29 = root$29.next;
			if (0 !== currentEntangledLane) {
				root$29 = entangledTransitionTypes;
				null === root$29 && (root$29 = entangledTransitionTypes = []);
				for (var i = 0; i < root$28.length; i++) {
					var transitionType = root$28[i];
					-1 === root$29.indexOf(transitionType) && root$29.push(transitionType);
				}
			}
		}
		null !== prevOnStartTransitionFinish && prevOnStartTransitionFinish(transition, returnValue);
	};
	var resumedCache = createCursor(null);
	function peekCacheFromPool() {
		var cacheResumedFromPreviousRender = resumedCache.current;
		return null !== cacheResumedFromPreviousRender ? cacheResumedFromPreviousRender : workInProgressRoot.pooledCache;
	}
	function pushTransition(offscreenWorkInProgress, prevCachePool) {
		null === prevCachePool ? push(resumedCache, resumedCache.current) : push(resumedCache, prevCachePool.pool);
	}
	function getSuspendedCache() {
		var cacheFromPool = peekCacheFromPool();
		return null === cacheFromPool ? null : {
			parent: CacheContext._currentValue,
			pool: cacheFromPool
		};
	}
	var SuspenseException = Error(formatProdErrorMessage(460)), SuspenseyCommitException = Error(formatProdErrorMessage(474)), SuspenseActionException = Error(formatProdErrorMessage(542)), noopSuspenseyCommitThenable = { then: function() {} };
	function isThenableResolved(thenable) {
		thenable = thenable.status;
		return "fulfilled" === thenable || "rejected" === thenable;
	}
	function trackUsedThenable(thenableState, thenable, index) {
		index = thenableState[index];
		void 0 === index ? thenableState.push(thenable) : index !== thenable && (thenable.then(noop$1, noop$1), thenable = index);
		switch (thenable.status) {
			case "fulfilled": return thenable.value;
			case "rejected":
				thenableState = thenable.reason;
				checkIfUseWrappedInAsyncCatch(thenableState);
				if (void 0 === thenableState && !("reason" in thenable)) throw Error(formatProdErrorMessage(600));
				throw thenableState;
			default:
				if ("string" === typeof thenable.status) thenable.then(noop$1, noop$1);
				else {
					thenableState = workInProgressRoot;
					if (null !== thenableState && 100 < thenableState.shellSuspendCounter) throw Error(formatProdErrorMessage(482));
					thenableState = thenable;
					thenableState.status = "pending";
					thenableState.then(function(fulfilledValue) {
						if ("pending" === thenable.status) {
							var fulfilledThenable = thenable;
							fulfilledThenable.status = "fulfilled";
							fulfilledThenable.value = fulfilledValue;
						}
					}, function(error) {
						if ("pending" === thenable.status) {
							var rejectedThenable = thenable;
							rejectedThenable.status = "rejected";
							rejectedThenable.reason = error;
						}
					});
				}
				switch (thenable.status) {
					case "fulfilled": return thenable.value;
					case "rejected": throw thenableState = thenable.reason, checkIfUseWrappedInAsyncCatch(thenableState), thenableState;
				}
				suspendedThenable = thenable;
				throw SuspenseException;
		}
	}
	function resolveLazy(lazyType) {
		try {
			return (0, lazyType._init)(lazyType._payload);
		} catch (x) {
			if (null !== x && "object" === typeof x && "function" === typeof x.then) throw suspendedThenable = x, SuspenseException;
			throw x;
		}
	}
	var suspendedThenable = null;
	function getSuspendedThenable() {
		if (null === suspendedThenable) throw Error(formatProdErrorMessage(459));
		var thenable = suspendedThenable;
		suspendedThenable = null;
		return thenable;
	}
	function checkIfUseWrappedInAsyncCatch(rejectedReason) {
		if (rejectedReason === SuspenseException || rejectedReason === SuspenseActionException) throw Error(formatProdErrorMessage(483));
	}
	var thenableState$1 = null, thenableIndexCounter$1 = 0;
	function unwrapThenable(thenable) {
		var index = thenableIndexCounter$1;
		thenableIndexCounter$1 += 1;
		null === thenableState$1 && (thenableState$1 = []);
		return trackUsedThenable(thenableState$1, thenable, index);
	}
	function coerceRef(workInProgress, element) {
		element = element.props.ref;
		workInProgress.ref = void 0 !== element ? element : null;
	}
	function throwOnInvalidObjectTypeImpl(returnFiber, newChild) {
		if (newChild.$$typeof === REACT_LEGACY_ELEMENT_TYPE) throw Error(formatProdErrorMessage(525));
		returnFiber = Object.prototype.toString.call(newChild);
		throw Error(formatProdErrorMessage(31, "[object Object]" === returnFiber ? "object with keys {" + Object.keys(newChild).join(", ") + "}" : returnFiber));
	}
	function createChildReconciler(shouldTrackSideEffects) {
		function deleteChild(returnFiber, childToDelete) {
			if (shouldTrackSideEffects) {
				var deletions = returnFiber.deletions;
				null === deletions ? (returnFiber.deletions = [childToDelete], returnFiber.flags |= 16) : deletions.push(childToDelete);
			}
		}
		function deleteRemainingChildren(returnFiber, currentFirstChild) {
			if (!shouldTrackSideEffects) return null;
			for (; null !== currentFirstChild;) deleteChild(returnFiber, currentFirstChild), currentFirstChild = currentFirstChild.sibling;
			return null;
		}
		function mapRemainingChildren(currentFirstChild) {
			for (var existingChildren = /* @__PURE__ */ new Map(); null !== currentFirstChild;) null === currentFirstChild.key ? existingChildren.set(currentFirstChild.index, currentFirstChild) : existingChildren.set(currentFirstChild.key, currentFirstChild), currentFirstChild = currentFirstChild.sibling;
			return existingChildren;
		}
		function useFiber(fiber, pendingProps) {
			fiber = createWorkInProgress(fiber, pendingProps);
			fiber.index = 0;
			fiber.sibling = null;
			return fiber;
		}
		function placeChild(newFiber, lastPlacedIndex, newIndex) {
			newFiber.index = newIndex;
			if (!shouldTrackSideEffects) return newFiber.flags |= 1048576, lastPlacedIndex;
			newIndex = newFiber.alternate;
			if (null !== newIndex) return newIndex = newIndex.index, newIndex < lastPlacedIndex ? (newFiber.flags |= 2, lastPlacedIndex) : newIndex;
			newFiber.flags |= 0x8000002;
			return lastPlacedIndex;
		}
		function placeSingleChild(newFiber) {
			shouldTrackSideEffects && null === newFiber.alternate && (newFiber.flags |= 0x8000002);
			return newFiber;
		}
		function updateTextNode(returnFiber, current, textContent, lanes) {
			if (null === current || 6 !== current.tag) return current = createFiberFromText(textContent, returnFiber.mode, lanes), current.return = returnFiber, current;
			current = useFiber(current, textContent);
			current.return = returnFiber;
			return current;
		}
		function updateElement(returnFiber, current, element, lanes) {
			var elementType = element.type;
			if (elementType === REACT_FRAGMENT_TYPE) return returnFiber = updateFragment(returnFiber, current, element.props.children, lanes, element.key), coerceRef(returnFiber, element), returnFiber;
			if (null !== current && (current.elementType === elementType || "object" === typeof elementType && null !== elementType && elementType.$$typeof === REACT_LAZY_TYPE && resolveLazy(elementType) === current.type)) return current = useFiber(current, element.props), coerceRef(current, element), current.return = returnFiber, current;
			current = createFiberFromTypeAndProps(element.type, element.key, element.props, null, returnFiber.mode, lanes);
			coerceRef(current, element);
			current.return = returnFiber;
			return current;
		}
		function updatePortal(returnFiber, current, portal, lanes) {
			if (null === current || 4 !== current.tag || current.stateNode.containerInfo !== portal.containerInfo || current.stateNode.implementation !== portal.implementation) return current = createFiberFromPortal(portal, returnFiber.mode, lanes), current.return = returnFiber, current;
			current = useFiber(current, portal.children || []);
			current.return = returnFiber;
			return current;
		}
		function updateFragment(returnFiber, current, fragment, lanes, key) {
			if (null === current || 7 !== current.tag) return current = createFiberFromFragment(fragment, returnFiber.mode, lanes, key), current.return = returnFiber, current;
			current = useFiber(current, fragment);
			current.return = returnFiber;
			return current;
		}
		function createChild(returnFiber, newChild, lanes) {
			if ("string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild) return newChild = createFiberFromText("" + newChild, returnFiber.mode, lanes), newChild.return = returnFiber, newChild;
			if ("object" === typeof newChild && null !== newChild) {
				switch (newChild.$$typeof) {
					case REACT_ELEMENT_TYPE: return lanes = createFiberFromTypeAndProps(newChild.type, newChild.key, newChild.props, null, returnFiber.mode, lanes), coerceRef(lanes, newChild), lanes.return = returnFiber, lanes;
					case REACT_PORTAL_TYPE: return newChild = createFiberFromPortal(newChild, returnFiber.mode, lanes), newChild.return = returnFiber, newChild;
					case REACT_LAZY_TYPE: return newChild = resolveLazy(newChild), createChild(returnFiber, newChild, lanes);
				}
				if (isArrayImpl(newChild) || getIteratorFn(newChild)) return newChild = createFiberFromFragment(newChild, returnFiber.mode, lanes, null), newChild.return = returnFiber, newChild;
				if ("function" === typeof newChild.then) return createChild(returnFiber, unwrapThenable(newChild), lanes);
				if (newChild.$$typeof === REACT_CONTEXT_TYPE) return createChild(returnFiber, readContextDuringReconciliation(returnFiber, newChild), lanes);
				throwOnInvalidObjectTypeImpl(returnFiber, newChild);
			}
			return null;
		}
		function updateSlot(returnFiber, oldFiber, newChild, lanes) {
			var key = null !== oldFiber ? oldFiber.key : null;
			if ("string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild) return null !== key ? null : updateTextNode(returnFiber, oldFiber, "" + newChild, lanes);
			if ("object" === typeof newChild && null !== newChild) {
				switch (newChild.$$typeof) {
					case REACT_ELEMENT_TYPE: return newChild.key === key ? updateElement(returnFiber, oldFiber, newChild, lanes) : null;
					case REACT_PORTAL_TYPE: return newChild.key === key ? updatePortal(returnFiber, oldFiber, newChild, lanes) : null;
					case REACT_LAZY_TYPE: return newChild = resolveLazy(newChild), updateSlot(returnFiber, oldFiber, newChild, lanes);
				}
				if (isArrayImpl(newChild) || getIteratorFn(newChild)) return null !== key ? null : updateFragment(returnFiber, oldFiber, newChild, lanes, null);
				if ("function" === typeof newChild.then) return updateSlot(returnFiber, oldFiber, unwrapThenable(newChild), lanes);
				if (newChild.$$typeof === REACT_CONTEXT_TYPE) return updateSlot(returnFiber, oldFiber, readContextDuringReconciliation(returnFiber, newChild), lanes);
				throwOnInvalidObjectTypeImpl(returnFiber, newChild);
			}
			return null;
		}
		function updateFromMap(existingChildren, returnFiber, newIdx, newChild, lanes) {
			if ("string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild) return existingChildren = existingChildren.get(newIdx) || null, updateTextNode(returnFiber, existingChildren, "" + newChild, lanes);
			if ("object" === typeof newChild && null !== newChild) {
				switch (newChild.$$typeof) {
					case REACT_ELEMENT_TYPE: return existingChildren = existingChildren.get(null === newChild.key ? newIdx : newChild.key) || null, updateElement(returnFiber, existingChildren, newChild, lanes);
					case REACT_PORTAL_TYPE: return existingChildren = existingChildren.get(null === newChild.key ? newIdx : newChild.key) || null, updatePortal(returnFiber, existingChildren, newChild, lanes);
					case REACT_LAZY_TYPE: return newChild = resolveLazy(newChild), updateFromMap(existingChildren, returnFiber, newIdx, newChild, lanes);
				}
				if (isArrayImpl(newChild) || getIteratorFn(newChild)) return existingChildren = existingChildren.get(newIdx) || null, updateFragment(returnFiber, existingChildren, newChild, lanes, null);
				if ("function" === typeof newChild.then) return updateFromMap(existingChildren, returnFiber, newIdx, unwrapThenable(newChild), lanes);
				if (newChild.$$typeof === REACT_CONTEXT_TYPE) return updateFromMap(existingChildren, returnFiber, newIdx, readContextDuringReconciliation(returnFiber, newChild), lanes);
				throwOnInvalidObjectTypeImpl(returnFiber, newChild);
			}
			return null;
		}
		function reconcileChildrenArray(returnFiber, currentFirstChild, newChildren, lanes) {
			for (var resultingFirstChild = null, previousNewFiber = null, oldFiber = currentFirstChild, newIdx = currentFirstChild = 0, nextOldFiber = null; null !== oldFiber && newIdx < newChildren.length; newIdx++) {
				oldFiber.index > newIdx ? (nextOldFiber = oldFiber, oldFiber = null) : nextOldFiber = oldFiber.sibling;
				var newFiber = updateSlot(returnFiber, oldFiber, newChildren[newIdx], lanes);
				if (null === newFiber) {
					null === oldFiber && (oldFiber = nextOldFiber);
					break;
				}
				shouldTrackSideEffects && oldFiber && null === newFiber.alternate && deleteChild(returnFiber, oldFiber);
				currentFirstChild = placeChild(newFiber, currentFirstChild, newIdx);
				null === previousNewFiber ? resultingFirstChild = newFiber : previousNewFiber.sibling = newFiber;
				previousNewFiber = newFiber;
				oldFiber = nextOldFiber;
			}
			if (newIdx === newChildren.length) return deleteRemainingChildren(returnFiber, oldFiber), isHydrating && pushTreeFork(returnFiber, newIdx), resultingFirstChild;
			if (null === oldFiber) {
				for (; newIdx < newChildren.length; newIdx++) oldFiber = createChild(returnFiber, newChildren[newIdx], lanes), null !== oldFiber && (currentFirstChild = placeChild(oldFiber, currentFirstChild, newIdx), null === previousNewFiber ? resultingFirstChild = oldFiber : previousNewFiber.sibling = oldFiber, previousNewFiber = oldFiber);
				isHydrating && pushTreeFork(returnFiber, newIdx);
				return resultingFirstChild;
			}
			for (oldFiber = mapRemainingChildren(oldFiber); newIdx < newChildren.length; newIdx++) nextOldFiber = updateFromMap(oldFiber, returnFiber, newIdx, newChildren[newIdx], lanes), null !== nextOldFiber && (shouldTrackSideEffects && (newFiber = nextOldFiber.alternate, null !== newFiber && oldFiber.delete(null === newFiber.key ? newIdx : newFiber.key)), currentFirstChild = placeChild(nextOldFiber, currentFirstChild, newIdx), null === previousNewFiber ? resultingFirstChild = nextOldFiber : previousNewFiber.sibling = nextOldFiber, previousNewFiber = nextOldFiber);
			shouldTrackSideEffects && oldFiber.forEach(function(child) {
				return deleteChild(returnFiber, child);
			});
			isHydrating && pushTreeFork(returnFiber, newIdx);
			return resultingFirstChild;
		}
		function reconcileChildrenIterator(returnFiber, currentFirstChild, newChildren, lanes) {
			if (null == newChildren) throw Error(formatProdErrorMessage(151));
			for (var resultingFirstChild = null, previousNewFiber = null, oldFiber = currentFirstChild, newIdx = currentFirstChild = 0, nextOldFiber = null, step = newChildren.next(); null !== oldFiber && !step.done; newIdx++, step = newChildren.next()) {
				oldFiber.index > newIdx ? (nextOldFiber = oldFiber, oldFiber = null) : nextOldFiber = oldFiber.sibling;
				var newFiber = updateSlot(returnFiber, oldFiber, step.value, lanes);
				if (null === newFiber) {
					null === oldFiber && (oldFiber = nextOldFiber);
					break;
				}
				shouldTrackSideEffects && oldFiber && null === newFiber.alternate && deleteChild(returnFiber, oldFiber);
				currentFirstChild = placeChild(newFiber, currentFirstChild, newIdx);
				null === previousNewFiber ? resultingFirstChild = newFiber : previousNewFiber.sibling = newFiber;
				previousNewFiber = newFiber;
				oldFiber = nextOldFiber;
			}
			if (step.done) return deleteRemainingChildren(returnFiber, oldFiber), isHydrating && pushTreeFork(returnFiber, newIdx), resultingFirstChild;
			if (null === oldFiber) {
				for (; !step.done; newIdx++, step = newChildren.next()) step = createChild(returnFiber, step.value, lanes), null !== step && (currentFirstChild = placeChild(step, currentFirstChild, newIdx), null === previousNewFiber ? resultingFirstChild = step : previousNewFiber.sibling = step, previousNewFiber = step);
				isHydrating && pushTreeFork(returnFiber, newIdx);
				return resultingFirstChild;
			}
			for (oldFiber = mapRemainingChildren(oldFiber); !step.done; newIdx++, step = newChildren.next()) step = updateFromMap(oldFiber, returnFiber, newIdx, step.value, lanes), null !== step && (shouldTrackSideEffects && (nextOldFiber = step.alternate, null !== nextOldFiber && oldFiber.delete(null === nextOldFiber.key ? newIdx : nextOldFiber.key)), currentFirstChild = placeChild(step, currentFirstChild, newIdx), null === previousNewFiber ? resultingFirstChild = step : previousNewFiber.sibling = step, previousNewFiber = step);
			shouldTrackSideEffects && oldFiber.forEach(function(child) {
				return deleteChild(returnFiber, child);
			});
			isHydrating && pushTreeFork(returnFiber, newIdx);
			return resultingFirstChild;
		}
		function reconcileChildFibersImpl(returnFiber, currentFirstChild, newChild, lanes) {
			"object" === typeof newChild && null !== newChild && newChild.type === REACT_FRAGMENT_TYPE && null === newChild.key && void 0 === newChild.props.ref && (newChild = newChild.props.children);
			if ("object" === typeof newChild && null !== newChild) {
				switch (newChild.$$typeof) {
					case REACT_ELEMENT_TYPE:
						a: {
							for (var key = newChild.key; null !== currentFirstChild;) {
								if (currentFirstChild.key === key) {
									key = newChild.type;
									if (key === REACT_FRAGMENT_TYPE) {
										if (7 === currentFirstChild.tag) {
											deleteRemainingChildren(returnFiber, currentFirstChild.sibling);
											lanes = useFiber(currentFirstChild, newChild.props.children);
											coerceRef(lanes, newChild);
											lanes.return = returnFiber;
											returnFiber = lanes;
											break a;
										}
									} else if (currentFirstChild.elementType === key || "object" === typeof key && null !== key && key.$$typeof === REACT_LAZY_TYPE && resolveLazy(key) === currentFirstChild.type) {
										deleteRemainingChildren(returnFiber, currentFirstChild.sibling);
										lanes = useFiber(currentFirstChild, newChild.props);
										coerceRef(lanes, newChild);
										lanes.return = returnFiber;
										returnFiber = lanes;
										break a;
									}
									deleteRemainingChildren(returnFiber, currentFirstChild);
									break;
								} else deleteChild(returnFiber, currentFirstChild);
								currentFirstChild = currentFirstChild.sibling;
							}
							newChild.type === REACT_FRAGMENT_TYPE ? (lanes = createFiberFromFragment(newChild.props.children, returnFiber.mode, lanes, newChild.key), coerceRef(lanes, newChild), lanes.return = returnFiber, returnFiber = lanes) : (lanes = createFiberFromTypeAndProps(newChild.type, newChild.key, newChild.props, null, returnFiber.mode, lanes), coerceRef(lanes, newChild), lanes.return = returnFiber, returnFiber = lanes);
						}
						return placeSingleChild(returnFiber);
					case REACT_PORTAL_TYPE:
						a: {
							for (key = newChild.key; null !== currentFirstChild;) {
								if (currentFirstChild.key === key) if (4 === currentFirstChild.tag && currentFirstChild.stateNode.containerInfo === newChild.containerInfo && currentFirstChild.stateNode.implementation === newChild.implementation) {
									deleteRemainingChildren(returnFiber, currentFirstChild.sibling);
									lanes = useFiber(currentFirstChild, newChild.children || []);
									lanes.return = returnFiber;
									returnFiber = lanes;
									break a;
								} else {
									deleteRemainingChildren(returnFiber, currentFirstChild);
									break;
								}
								else deleteChild(returnFiber, currentFirstChild);
								currentFirstChild = currentFirstChild.sibling;
							}
							lanes = createFiberFromPortal(newChild, returnFiber.mode, lanes);
							lanes.return = returnFiber;
							returnFiber = lanes;
						}
						return placeSingleChild(returnFiber);
					case REACT_LAZY_TYPE: return newChild = resolveLazy(newChild), reconcileChildFibersImpl(returnFiber, currentFirstChild, newChild, lanes);
				}
				if (isArrayImpl(newChild)) return reconcileChildrenArray(returnFiber, currentFirstChild, newChild, lanes);
				if (getIteratorFn(newChild)) {
					key = getIteratorFn(newChild);
					if ("function" !== typeof key) throw Error(formatProdErrorMessage(150));
					newChild = key.call(newChild);
					return reconcileChildrenIterator(returnFiber, currentFirstChild, newChild, lanes);
				}
				if ("function" === typeof newChild.then) return reconcileChildFibersImpl(returnFiber, currentFirstChild, unwrapThenable(newChild), lanes);
				if (newChild.$$typeof === REACT_CONTEXT_TYPE) return reconcileChildFibersImpl(returnFiber, currentFirstChild, readContextDuringReconciliation(returnFiber, newChild), lanes);
				throwOnInvalidObjectTypeImpl(returnFiber, newChild);
			}
			return "string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild ? (newChild = "" + newChild, null !== currentFirstChild && 6 === currentFirstChild.tag ? (deleteRemainingChildren(returnFiber, currentFirstChild.sibling), lanes = useFiber(currentFirstChild, newChild), lanes.return = returnFiber, returnFiber = lanes) : (deleteRemainingChildren(returnFiber, currentFirstChild), lanes = createFiberFromText(newChild, returnFiber.mode, lanes), lanes.return = returnFiber, returnFiber = lanes), placeSingleChild(returnFiber)) : deleteRemainingChildren(returnFiber, currentFirstChild);
		}
		return function(returnFiber, currentFirstChild, newChild, lanes) {
			try {
				thenableIndexCounter$1 = 0;
				var firstChildFiber = reconcileChildFibersImpl(returnFiber, currentFirstChild, newChild, lanes);
				thenableState$1 = null;
				return firstChildFiber;
			} catch (x) {
				if (x === SuspenseException || x === SuspenseActionException) throw x;
				var fiber = createFiberImplClass(29, x, null, returnFiber.mode);
				fiber.lanes = lanes;
				fiber.return = returnFiber;
				return fiber;
			}
		};
	}
	var reconcileChildFibers = createChildReconciler(!0), mountChildFibers = createChildReconciler(!1), hasForceUpdate = !1;
	function initializeUpdateQueue(fiber) {
		fiber.updateQueue = {
			baseState: fiber.memoizedState,
			firstBaseUpdate: null,
			lastBaseUpdate: null,
			shared: {
				pending: null,
				lanes: 0,
				hiddenCallbacks: null
			},
			callbacks: null
		};
	}
	function cloneUpdateQueue(current, workInProgress) {
		current = current.updateQueue;
		workInProgress.updateQueue === current && (workInProgress.updateQueue = {
			baseState: current.baseState,
			firstBaseUpdate: current.firstBaseUpdate,
			lastBaseUpdate: current.lastBaseUpdate,
			shared: current.shared,
			callbacks: null
		});
	}
	function createUpdate(lane) {
		return {
			lane,
			tag: 0,
			payload: null,
			callback: null,
			next: null
		};
	}
	function enqueueUpdate(fiber, update, lane) {
		var updateQueue = fiber.updateQueue;
		if (null === updateQueue) return null;
		updateQueue = updateQueue.shared;
		if (0 !== (executionContext & 2)) {
			var pending = updateQueue.pending;
			null === pending ? update.next = update : (update.next = pending.next, pending.next = update);
			updateQueue.pending = update;
			update = getRootForUpdatedFiber(fiber);
			markUpdateLaneFromFiberToRoot(fiber, null, lane);
			return update;
		}
		enqueueUpdate$1(fiber, updateQueue, update, lane);
		return getRootForUpdatedFiber(fiber);
	}
	function entangleTransitions(root, fiber, lane) {
		fiber = fiber.updateQueue;
		if (null !== fiber && (fiber = fiber.shared, 0 !== (lane & 4194048))) {
			var queueLanes = fiber.lanes;
			queueLanes &= root.pendingLanes;
			lane |= queueLanes;
			fiber.lanes = lane;
			markRootEntangled(root, lane);
		}
	}
	function enqueueCapturedUpdate(workInProgress, capturedUpdate) {
		var queue = workInProgress.updateQueue, current = workInProgress.alternate;
		if (null !== current && (current = current.updateQueue, queue === current)) {
			var newFirst = null, newLast = null;
			queue = queue.firstBaseUpdate;
			if (null !== queue) {
				do {
					var clone = {
						lane: queue.lane,
						tag: queue.tag,
						payload: queue.payload,
						callback: null,
						next: null
					};
					null === newLast ? newFirst = newLast = clone : newLast = newLast.next = clone;
					queue = queue.next;
				} while (null !== queue);
				null === newLast ? newFirst = newLast = capturedUpdate : newLast = newLast.next = capturedUpdate;
			} else newFirst = newLast = capturedUpdate;
			queue = {
				baseState: current.baseState,
				firstBaseUpdate: newFirst,
				lastBaseUpdate: newLast,
				shared: current.shared,
				callbacks: current.callbacks
			};
			workInProgress.updateQueue = queue;
			return;
		}
		workInProgress = queue.lastBaseUpdate;
		null === workInProgress ? queue.firstBaseUpdate = capturedUpdate : workInProgress.next = capturedUpdate;
		queue.lastBaseUpdate = capturedUpdate;
	}
	var didReadFromEntangledAsyncAction = !1;
	function suspendIfUpdateReadFromEntangledAsyncAction() {
		if (didReadFromEntangledAsyncAction) {
			var entangledActionThenable = currentEntangledActionThenable;
			if (null !== entangledActionThenable) throw entangledActionThenable;
		}
	}
	function processUpdateQueue(workInProgress$jscomp$0, props, instance$jscomp$0, renderLanes) {
		didReadFromEntangledAsyncAction = !1;
		var queue = workInProgress$jscomp$0.updateQueue;
		hasForceUpdate = !1;
		var firstBaseUpdate = queue.firstBaseUpdate, lastBaseUpdate = queue.lastBaseUpdate, pendingQueue = queue.shared.pending;
		if (null !== pendingQueue) {
			queue.shared.pending = null;
			var lastPendingUpdate = pendingQueue, firstPendingUpdate = lastPendingUpdate.next;
			lastPendingUpdate.next = null;
			null === lastBaseUpdate ? firstBaseUpdate = firstPendingUpdate : lastBaseUpdate.next = firstPendingUpdate;
			lastBaseUpdate = lastPendingUpdate;
			var current = workInProgress$jscomp$0.alternate;
			null !== current && (current = current.updateQueue, pendingQueue = current.lastBaseUpdate, pendingQueue !== lastBaseUpdate && (null === pendingQueue ? current.firstBaseUpdate = firstPendingUpdate : pendingQueue.next = firstPendingUpdate, current.lastBaseUpdate = lastPendingUpdate));
		}
		if (null !== firstBaseUpdate) {
			var newState = queue.baseState;
			lastBaseUpdate = 0;
			current = firstPendingUpdate = lastPendingUpdate = null;
			pendingQueue = firstBaseUpdate;
			do {
				var updateLane = pendingQueue.lane & -536870913, isHiddenUpdate = updateLane !== pendingQueue.lane;
				if (isHiddenUpdate ? (workInProgressRootRenderLanes & updateLane) === updateLane : (renderLanes & updateLane) === updateLane) {
					0 !== updateLane && updateLane === currentEntangledLane && (didReadFromEntangledAsyncAction = !0);
					null !== current && (current = current.next = {
						lane: 0,
						tag: pendingQueue.tag,
						payload: pendingQueue.payload,
						callback: null,
						next: null
					});
					a: {
						var workInProgress = workInProgress$jscomp$0, update = pendingQueue;
						updateLane = props;
						var instance = instance$jscomp$0;
						switch (update.tag) {
							case 1:
								workInProgress = update.payload;
								if ("function" === typeof workInProgress) {
									newState = workInProgress.call(instance, newState, updateLane);
									break a;
								}
								newState = workInProgress;
								break a;
							case 3: workInProgress.flags = workInProgress.flags & -65537 | 128;
							case 0:
								workInProgress = update.payload;
								updateLane = "function" === typeof workInProgress ? workInProgress.call(instance, newState, updateLane) : workInProgress;
								if (null === updateLane || void 0 === updateLane) break a;
								newState = assign({}, newState, updateLane);
								break a;
							case 2: hasForceUpdate = !0;
						}
					}
					updateLane = pendingQueue.callback;
					null !== updateLane && (workInProgress$jscomp$0.flags |= 64, isHiddenUpdate && (workInProgress$jscomp$0.flags |= 8192), isHiddenUpdate = queue.callbacks, null === isHiddenUpdate ? queue.callbacks = [updateLane] : isHiddenUpdate.push(updateLane));
				} else isHiddenUpdate = {
					lane: updateLane,
					tag: pendingQueue.tag,
					payload: pendingQueue.payload,
					callback: pendingQueue.callback,
					next: null
				}, null === current ? (firstPendingUpdate = current = isHiddenUpdate, lastPendingUpdate = newState) : current = current.next = isHiddenUpdate, lastBaseUpdate |= updateLane;
				pendingQueue = pendingQueue.next;
				if (null === pendingQueue) if (pendingQueue = queue.shared.pending, null === pendingQueue) break;
				else isHiddenUpdate = pendingQueue, pendingQueue = isHiddenUpdate.next, isHiddenUpdate.next = null, queue.lastBaseUpdate = isHiddenUpdate, queue.shared.pending = null;
			} while (1);
			null === current && (lastPendingUpdate = newState);
			queue.baseState = lastPendingUpdate;
			queue.firstBaseUpdate = firstPendingUpdate;
			queue.lastBaseUpdate = current;
			null === firstBaseUpdate && (queue.shared.lanes = 0);
			workInProgressRootSkippedLanes |= lastBaseUpdate;
			workInProgress$jscomp$0.lanes = lastBaseUpdate;
			workInProgress$jscomp$0.memoizedState = newState;
		}
	}
	function callCallback(callback, context) {
		if ("function" !== typeof callback) throw Error(formatProdErrorMessage(191, callback));
		callback.call(context);
	}
	function commitCallbacks(updateQueue, context) {
		var callbacks = updateQueue.callbacks;
		if (null !== callbacks) for (updateQueue.callbacks = null, updateQueue = 0; updateQueue < callbacks.length; updateQueue++) callCallback(callbacks[updateQueue], context);
	}
	var currentTreeHiddenStackCursor = createCursor(null), prevEntangledRenderLanesCursor = createCursor(0);
	function pushHiddenContext(fiber, context) {
		fiber = entangledRenderLanes;
		push(prevEntangledRenderLanesCursor, fiber);
		push(currentTreeHiddenStackCursor, context);
		entangledRenderLanes = fiber | context.baseLanes;
	}
	function reuseHiddenContextOnStack() {
		push(prevEntangledRenderLanesCursor, entangledRenderLanes);
		push(currentTreeHiddenStackCursor, currentTreeHiddenStackCursor.current);
	}
	function popHiddenContext() {
		entangledRenderLanes = prevEntangledRenderLanesCursor.current;
		pop(currentTreeHiddenStackCursor);
		pop(prevEntangledRenderLanesCursor);
	}
	var suspenseHandlerStackCursor = createCursor(null), shellBoundary = null;
	function pushPrimaryTreeSuspenseHandler(handler) {
		var current = handler.alternate;
		push(suspenseStackCursor, suspenseStackCursor.current & 1);
		push(suspenseHandlerStackCursor, handler);
		null === shellBoundary && (null === current || null !== currentTreeHiddenStackCursor.current ? shellBoundary = handler : null !== current.memoizedState && (shellBoundary = handler));
	}
	function pushDehydratedActivitySuspenseHandler(fiber) {
		push(suspenseStackCursor, suspenseStackCursor.current);
		push(suspenseHandlerStackCursor, fiber);
		null === shellBoundary && (shellBoundary = fiber);
	}
	function pushOffscreenSuspenseHandler(fiber) {
		22 === fiber.tag ? (push(suspenseStackCursor, suspenseStackCursor.current), push(suspenseHandlerStackCursor, fiber), null === shellBoundary && (shellBoundary = fiber)) : reuseSuspenseHandlerOnStack();
	}
	function reuseSuspenseHandlerOnStack() {
		push(suspenseStackCursor, suspenseStackCursor.current);
		push(suspenseHandlerStackCursor, suspenseHandlerStackCursor.current);
	}
	function popSuspenseHandler(fiber) {
		pop(suspenseHandlerStackCursor);
		shellBoundary === fiber && (shellBoundary = null);
		pop(suspenseStackCursor);
	}
	var suspenseStackCursor = createCursor(0);
	function pushSuspenseListContext(fiber, newContext) {
		push(suspenseHandlerStackCursor, suspenseHandlerStackCursor.current);
		push(suspenseStackCursor, newContext);
	}
	function popSuspenseListContext(fiber) {
		pop(suspenseStackCursor);
		pop(suspenseHandlerStackCursor);
		shellBoundary === fiber && (shellBoundary = null);
	}
	function findFirstSuspended(row) {
		for (var node = row; null !== node;) {
			if (13 === node.tag) {
				var state = node.memoizedState;
				if (null !== state && (state = state.dehydrated, null === state || isSuspenseInstancePending(state) || isSuspenseInstanceFallback(state))) return node;
			} else if (19 === node.tag && "independent" !== node.memoizedProps.revealOrder) {
				if (0 !== (node.flags & 128)) return node;
			} else if (null !== node.child) {
				node.child.return = node;
				node = node.child;
				continue;
			}
			if (node === row) break;
			for (; null === node.sibling;) {
				if (null === node.return || node.return === row) return null;
				node = node.return;
			}
			node.sibling.return = node.return;
			node = node.sibling;
		}
		return null;
	}
	var renderLanes = 0, currentlyRenderingFiber = null, currentHook = null, workInProgressHook = null, didScheduleRenderPhaseUpdate = !1, didScheduleRenderPhaseUpdateDuringThisPass = !1, shouldDoubleInvokeUserFnsInHooksDEV = !1, localIdCounter = 0, thenableIndexCounter = 0, thenableState = null, globalClientIdCounter = 0;
	function throwInvalidHookError() {
		throw Error(formatProdErrorMessage(321));
	}
	function areHookInputsEqual(nextDeps, prevDeps) {
		if (null === prevDeps) return !1;
		for (var i = 0; i < prevDeps.length && i < nextDeps.length; i++) if (!objectIs(nextDeps[i], prevDeps[i])) return !1;
		return !0;
	}
	function renderWithHooks(current, workInProgress, Component, props, secondArg, nextRenderLanes) {
		renderLanes = nextRenderLanes;
		currentlyRenderingFiber = workInProgress;
		workInProgress.memoizedState = null;
		workInProgress.updateQueue = null;
		workInProgress.lanes = 0;
		ReactSharedInternals.H = null === current || null === current.memoizedState ? HooksDispatcherOnMount : HooksDispatcherOnUpdate;
		shouldDoubleInvokeUserFnsInHooksDEV = !1;
		nextRenderLanes = Component(props, secondArg);
		shouldDoubleInvokeUserFnsInHooksDEV = !1;
		didScheduleRenderPhaseUpdateDuringThisPass && (nextRenderLanes = renderWithHooksAgain(workInProgress, Component, props, secondArg));
		finishRenderingHooks(current);
		return nextRenderLanes;
	}
	function finishRenderingHooks(current) {
		ReactSharedInternals.H = ContextOnlyDispatcher;
		var didRenderTooFewHooks = null !== currentHook && null !== currentHook.next;
		renderLanes = 0;
		workInProgressHook = currentHook = currentlyRenderingFiber = null;
		didScheduleRenderPhaseUpdate = !1;
		thenableIndexCounter = 0;
		thenableState = null;
		if (didRenderTooFewHooks) throw Error(formatProdErrorMessage(300));
		null === current || didReceiveUpdate || (current = current.dependencies, null !== current && checkIfContextChanged(current) && (didReceiveUpdate = !0));
	}
	function renderWithHooksAgain(workInProgress, Component, props, secondArg) {
		currentlyRenderingFiber = workInProgress;
		var numberOfReRenders = 0;
		do {
			didScheduleRenderPhaseUpdateDuringThisPass && (thenableState = null);
			thenableIndexCounter = 0;
			didScheduleRenderPhaseUpdateDuringThisPass = !1;
			if (25 <= numberOfReRenders) throw Error(formatProdErrorMessage(301));
			numberOfReRenders += 1;
			workInProgressHook = currentHook = null;
			if (null != workInProgress.updateQueue) {
				var children = workInProgress.updateQueue;
				children.lastEffect = null;
				children.events = null;
				children.stores = null;
				null != children.memoCache && (children.memoCache.index = 0);
			}
			ReactSharedInternals.H = HooksDispatcherOnRerender;
			children = Component(props, secondArg);
		} while (didScheduleRenderPhaseUpdateDuringThisPass);
		return children;
	}
	function TransitionAwareHostComponent() {
		var dispatcher = ReactSharedInternals.H, maybeThenable = dispatcher.useState()[0];
		maybeThenable = "function" === typeof maybeThenable.then ? useThenable(maybeThenable) : maybeThenable;
		dispatcher = dispatcher.useState()[0];
		(null !== currentHook ? currentHook.memoizedState : null) !== dispatcher && (currentlyRenderingFiber.flags |= 1024);
		return maybeThenable;
	}
	function checkDidRenderIdHook() {
		var didRenderIdHook = 0 !== localIdCounter;
		localIdCounter = 0;
		return didRenderIdHook;
	}
	function bailoutHooks(current, workInProgress, lanes) {
		workInProgress.updateQueue = current.updateQueue;
		workInProgress.flags &= -2053;
		current.lanes &= ~lanes;
	}
	function resetHooksOnUnwind(workInProgress) {
		if (didScheduleRenderPhaseUpdate) {
			for (workInProgress = workInProgress.memoizedState; null !== workInProgress;) {
				var queue = workInProgress.queue;
				null !== queue && (queue.pending = null);
				workInProgress = workInProgress.next;
			}
			didScheduleRenderPhaseUpdate = !1;
		}
		renderLanes = 0;
		workInProgressHook = currentHook = currentlyRenderingFiber = null;
		didScheduleRenderPhaseUpdateDuringThisPass = !1;
		thenableIndexCounter = localIdCounter = 0;
		thenableState = null;
	}
	function mountWorkInProgressHook() {
		var hook = {
			memoizedState: null,
			baseState: null,
			baseQueue: null,
			queue: null,
			next: null
		};
		null === workInProgressHook ? currentlyRenderingFiber.memoizedState = workInProgressHook = hook : workInProgressHook = workInProgressHook.next = hook;
		return workInProgressHook;
	}
	function updateWorkInProgressHook() {
		if (null === currentHook) {
			var nextCurrentHook = currentlyRenderingFiber.alternate;
			nextCurrentHook = null !== nextCurrentHook ? nextCurrentHook.memoizedState : null;
		} else nextCurrentHook = currentHook.next;
		var nextWorkInProgressHook = null === workInProgressHook ? currentlyRenderingFiber.memoizedState : workInProgressHook.next;
		if (null !== nextWorkInProgressHook) workInProgressHook = nextWorkInProgressHook, currentHook = nextCurrentHook;
		else {
			if (null === nextCurrentHook) {
				if (null === currentlyRenderingFiber.alternate) throw Error(formatProdErrorMessage(467));
				throw Error(formatProdErrorMessage(310));
			}
			currentHook = nextCurrentHook;
			nextCurrentHook = {
				memoizedState: currentHook.memoizedState,
				baseState: currentHook.baseState,
				baseQueue: currentHook.baseQueue,
				queue: currentHook.queue,
				next: null
			};
			null === workInProgressHook ? currentlyRenderingFiber.memoizedState = workInProgressHook = nextCurrentHook : workInProgressHook = workInProgressHook.next = nextCurrentHook;
		}
		return workInProgressHook;
	}
	function createFunctionComponentUpdateQueue() {
		return {
			lastEffect: null,
			events: null,
			stores: null,
			memoCache: null
		};
	}
	function useThenable(thenable) {
		var index = thenableIndexCounter;
		thenableIndexCounter += 1;
		null === thenableState && (thenableState = []);
		thenable = trackUsedThenable(thenableState, thenable, index);
		index = currentlyRenderingFiber;
		null === (null === workInProgressHook ? index.memoizedState : workInProgressHook.next) && (index = index.alternate, ReactSharedInternals.H = null === index || null === index.memoizedState ? HooksDispatcherOnMount : HooksDispatcherOnUpdate);
		return thenable;
	}
	function use(usable) {
		if (null !== usable && "object" === typeof usable) {
			if ("function" === typeof usable.then) return useThenable(usable);
			if (usable.$$typeof === REACT_RECOVERABLE_TYPE) return;
			if (usable.$$typeof === REACT_CONTEXT_TYPE) return readContext(usable);
		}
		throw Error(formatProdErrorMessage(438, String(usable)));
	}
	function useMemoCache(size) {
		var memoCache = null, updateQueue = currentlyRenderingFiber.updateQueue;
		null !== updateQueue && (memoCache = updateQueue.memoCache);
		if (null == memoCache) {
			var current = currentlyRenderingFiber.alternate;
			null !== current && (current = current.updateQueue, null !== current && (current = current.memoCache, null != current && (memoCache = {
				data: current.data.map(function(array) {
					return array.slice();
				}),
				index: 0
			})));
		}
		memoCache ??= {
			data: [],
			index: 0
		};
		null === updateQueue && (updateQueue = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = updateQueue);
		updateQueue.memoCache = memoCache;
		updateQueue = memoCache.data[memoCache.index];
		if (void 0 === updateQueue) for (updateQueue = memoCache.data[memoCache.index] = Array(size), current = 0; current < size; current++) updateQueue[current] = REACT_MEMO_CACHE_SENTINEL;
		memoCache.index++;
		return updateQueue;
	}
	function basicStateReducer(state, action) {
		return "function" === typeof action ? action(state) : action;
	}
	function updateReducer(reducer) {
		return updateReducerImpl(updateWorkInProgressHook(), currentHook, reducer);
	}
	function updateReducerImpl(hook, current, reducer) {
		var queue = hook.queue;
		if (null === queue) throw Error(formatProdErrorMessage(311));
		queue.lastRenderedReducer = reducer;
		var baseQueue = hook.baseQueue, pendingQueue = queue.pending;
		if (null !== pendingQueue) {
			if (null !== baseQueue) {
				var baseFirst = baseQueue.next;
				baseQueue.next = pendingQueue.next;
				pendingQueue.next = baseFirst;
			}
			current.baseQueue = baseQueue = pendingQueue;
			queue.pending = null;
		}
		pendingQueue = hook.baseState;
		if (null === baseQueue) hook.memoizedState = pendingQueue;
		else {
			current = baseQueue.next;
			var newBaseQueueFirst = baseFirst = null, newBaseQueueLast = null, update = current, didReadFromEntangledAsyncAction$64 = !1;
			do {
				var updateLane = update.lane & -536870913;
				if (updateLane !== update.lane ? (workInProgressRootRenderLanes & updateLane) === updateLane : (renderLanes & updateLane) === updateLane) {
					var revertLane = update.revertLane;
					if (0 === revertLane) null !== newBaseQueueLast && (newBaseQueueLast = newBaseQueueLast.next = {
						lane: 0,
						revertLane: 0,
						gesture: null,
						action: update.action,
						hasEagerState: update.hasEagerState,
						eagerState: update.eagerState,
						next: null
					}), updateLane === currentEntangledLane && (didReadFromEntangledAsyncAction$64 = !0);
					else if ((renderLanes & revertLane) === revertLane) {
						update = update.next;
						revertLane === currentEntangledLane && (didReadFromEntangledAsyncAction$64 = !0);
						continue;
					} else updateLane = {
						lane: 0,
						revertLane: update.revertLane,
						gesture: null,
						action: update.action,
						hasEagerState: update.hasEagerState,
						eagerState: update.eagerState,
						next: null
					}, null === newBaseQueueLast ? (newBaseQueueFirst = newBaseQueueLast = updateLane, baseFirst = pendingQueue) : newBaseQueueLast = newBaseQueueLast.next = updateLane, currentlyRenderingFiber.lanes |= revertLane, workInProgressRootSkippedLanes |= revertLane;
					updateLane = update.action;
					shouldDoubleInvokeUserFnsInHooksDEV && reducer(pendingQueue, updateLane);
					pendingQueue = update.hasEagerState ? update.eagerState : reducer(pendingQueue, updateLane);
				} else revertLane = {
					lane: updateLane,
					revertLane: update.revertLane,
					gesture: update.gesture,
					action: update.action,
					hasEagerState: update.hasEagerState,
					eagerState: update.eagerState,
					next: null
				}, null === newBaseQueueLast ? (newBaseQueueFirst = newBaseQueueLast = revertLane, baseFirst = pendingQueue) : newBaseQueueLast = newBaseQueueLast.next = revertLane, currentlyRenderingFiber.lanes |= updateLane, workInProgressRootSkippedLanes |= updateLane;
				update = update.next;
			} while (null !== update && update !== current);
			null === newBaseQueueLast ? baseFirst = pendingQueue : newBaseQueueLast.next = newBaseQueueFirst;
			if (!objectIs(pendingQueue, hook.memoizedState) && (didReceiveUpdate = !0, didReadFromEntangledAsyncAction$64 && (reducer = currentEntangledActionThenable, null !== reducer))) throw reducer;
			hook.memoizedState = pendingQueue;
			hook.baseState = baseFirst;
			hook.baseQueue = newBaseQueueLast;
			queue.lastRenderedState = pendingQueue;
		}
		null === baseQueue && (queue.lanes = 0);
		return [hook.memoizedState, queue.dispatch];
	}
	function rerenderReducer(reducer) {
		var hook = updateWorkInProgressHook(), queue = hook.queue;
		if (null === queue) throw Error(formatProdErrorMessage(311));
		queue.lastRenderedReducer = reducer;
		var dispatch = queue.dispatch, lastRenderPhaseUpdate = queue.pending, newState = hook.memoizedState;
		if (null !== lastRenderPhaseUpdate) {
			queue.pending = null;
			var update = lastRenderPhaseUpdate = lastRenderPhaseUpdate.next;
			do
				newState = reducer(newState, update.action), update = update.next;
			while (update !== lastRenderPhaseUpdate);
			objectIs(newState, hook.memoizedState) || (didReceiveUpdate = !0);
			hook.memoizedState = newState;
			null === hook.baseQueue && (hook.baseState = newState);
			queue.lastRenderedState = newState;
		}
		return [newState, dispatch];
	}
	function updateSyncExternalStore(subscribe, getSnapshot, getServerSnapshot) {
		var fiber = currentlyRenderingFiber, hook = updateWorkInProgressHook(), isHydrating$jscomp$0 = isHydrating;
		if (isHydrating$jscomp$0) {
			if (void 0 === getServerSnapshot) throw Error(formatProdErrorMessage(407));
			getServerSnapshot = getServerSnapshot();
		} else getServerSnapshot = getSnapshot();
		var snapshotChanged = !objectIs((currentHook || hook).memoizedState, getServerSnapshot);
		snapshotChanged && (hook.memoizedState = getServerSnapshot, didReceiveUpdate = !0);
		hook = hook.queue;
		updateEffect(subscribeToStore.bind(null, fiber, hook, subscribe), [subscribe]);
		subscribe = hook.getSnapshot !== getSnapshot || snapshotChanged || null !== workInProgressHook && 0 !== (workInProgressHook.memoizedState.tag & 1);
		pushSimpleEffect(subscribe ? 9 : 8, { destroy: void 0 }, updateStoreInstance.bind(null, fiber, hook, getServerSnapshot, getSnapshot), null);
		if (subscribe) {
			fiber.flags |= 2048;
			if (null === workInProgressRoot) throw Error(formatProdErrorMessage(349));
			isHydrating$jscomp$0 || 0 !== (renderLanes & 127) || pushStoreConsistencyCheck(fiber, getSnapshot, getServerSnapshot);
		}
		return getServerSnapshot;
	}
	function pushStoreConsistencyCheck(fiber, getSnapshot, renderedSnapshot) {
		fiber.flags |= 16384;
		fiber = {
			getSnapshot,
			value: renderedSnapshot
		};
		getSnapshot = currentlyRenderingFiber.updateQueue;
		null === getSnapshot ? (getSnapshot = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = getSnapshot, getSnapshot.stores = [fiber]) : (renderedSnapshot = getSnapshot.stores, null === renderedSnapshot ? getSnapshot.stores = [fiber] : renderedSnapshot.push(fiber));
	}
	function updateStoreInstance(fiber, inst, nextSnapshot, getSnapshot) {
		inst.value = nextSnapshot;
		inst.getSnapshot = getSnapshot;
		checkIfSnapshotChanged(inst) && forceStoreRerender(fiber);
	}
	function subscribeToStore(fiber, inst, subscribe) {
		return subscribe(function() {
			checkIfSnapshotChanged(inst) && forceStoreRerender(fiber);
		});
	}
	function checkIfSnapshotChanged(inst) {
		var latestGetSnapshot = inst.getSnapshot;
		inst = inst.value;
		try {
			var nextValue = latestGetSnapshot();
			return !objectIs(inst, nextValue);
		} catch (error) {
			return !0;
		}
	}
	function forceStoreRerender(fiber) {
		var root = enqueueConcurrentRenderForLane(fiber, 2);
		null !== root && scheduleUpdateOnFiber(root, fiber, 2);
	}
	function mountStateImpl(initialState) {
		var hook = mountWorkInProgressHook();
		if ("function" === typeof initialState) {
			var initialStateInitializer = initialState;
			initialState = initialStateInitializer();
			if (shouldDoubleInvokeUserFnsInHooksDEV) {
				setIsStrictModeForDevtools(!0);
				try {
					initialStateInitializer();
				} finally {
					setIsStrictModeForDevtools(!1);
				}
			}
		}
		hook.memoizedState = hook.baseState = initialState;
		hook.queue = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: basicStateReducer,
			lastRenderedState: initialState
		};
		return hook;
	}
	function updateOptimisticImpl(hook, current, passthrough, reducer) {
		hook.baseState = passthrough;
		return updateReducerImpl(hook, currentHook, "function" === typeof reducer ? reducer : basicStateReducer);
	}
	function dispatchActionState(fiber, actionQueue, setPendingState, setState, payload) {
		if (isRenderPhaseUpdate(fiber)) throw Error(formatProdErrorMessage(485));
		fiber = actionQueue.action;
		if (null !== fiber) {
			var actionNode = {
				payload,
				action: fiber,
				next: null,
				isTransition: !0,
				status: "pending",
				value: null,
				reason: null,
				listeners: [],
				then: function(listener) {
					actionNode.listeners.push(listener);
				}
			};
			null !== ReactSharedInternals.T ? setPendingState(!0) : actionNode.isTransition = !1;
			setState(actionNode);
			setPendingState = actionQueue.pending;
			null === setPendingState ? (actionNode.next = actionQueue.pending = actionNode, runActionStateAction(actionQueue, actionNode)) : (actionNode.next = setPendingState.next, actionQueue.pending = setPendingState.next = actionNode);
		}
	}
	function runActionStateAction(actionQueue, node) {
		var action = node.action, payload = node.payload, prevState = actionQueue.state;
		if (node.isTransition) {
			var prevTransition = ReactSharedInternals.T, currentTransition = {};
			currentTransition.types = null !== prevTransition ? prevTransition.types : null;
			ReactSharedInternals.T = currentTransition;
			try {
				var returnValue = action(prevState, payload), onStartTransitionFinish = ReactSharedInternals.S;
				null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
				handleActionReturnValue(actionQueue, node, returnValue);
			} catch (error) {
				onActionError(actionQueue, node, error);
			} finally {
				null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
			}
		} else try {
			prevTransition = action(prevState, payload), handleActionReturnValue(actionQueue, node, prevTransition);
		} catch (error$70) {
			onActionError(actionQueue, node, error$70);
		}
	}
	function handleActionReturnValue(actionQueue, node, returnValue) {
		null !== returnValue && "object" === typeof returnValue && "function" === typeof returnValue.then ? returnValue.then(function(nextState) {
			onActionSuccess(actionQueue, node, nextState);
		}, function(error) {
			return onActionError(actionQueue, node, error);
		}) : onActionSuccess(actionQueue, node, returnValue);
	}
	function onActionSuccess(actionQueue, actionNode, nextState) {
		actionNode.status = "fulfilled";
		actionNode.value = nextState;
		notifyActionListeners(actionNode);
		actionQueue.state = nextState;
		actionNode = actionQueue.pending;
		null !== actionNode && (nextState = actionNode.next, nextState === actionNode ? actionQueue.pending = null : (nextState = nextState.next, actionNode.next = nextState, runActionStateAction(actionQueue, nextState)));
	}
	function onActionError(actionQueue, actionNode, error) {
		var last = actionQueue.pending;
		actionQueue.pending = null;
		if (null !== last) {
			last = last.next;
			do
				actionNode.status = "rejected", actionNode.reason = error, notifyActionListeners(actionNode), actionNode = actionNode.next;
			while (actionNode !== last);
		}
		actionQueue.action = null;
	}
	function notifyActionListeners(actionNode) {
		actionNode = actionNode.listeners;
		for (var i = 0; i < actionNode.length; i++) (0, actionNode[i])();
	}
	function actionStateReducer(oldState, newState) {
		return newState;
	}
	function mountActionState(action, initialStateProp) {
		if (isHydrating) {
			var ssrFormState = workInProgressRoot.formState;
			if (null !== ssrFormState) {
				a: {
					var JSCompiler_inline_result = currentlyRenderingFiber;
					if (isHydrating) {
						if (nextHydratableInstance) {
							b: {
								var JSCompiler_inline_result$jscomp$0 = nextHydratableInstance;
								for (var inRootOrSingleton = rootOrSingletonContext; 8 !== JSCompiler_inline_result$jscomp$0.nodeType;) {
									if (!inRootOrSingleton) {
										JSCompiler_inline_result$jscomp$0 = null;
										break b;
									}
									JSCompiler_inline_result$jscomp$0 = getNextHydratable(JSCompiler_inline_result$jscomp$0.nextSibling);
									if (null === JSCompiler_inline_result$jscomp$0) {
										JSCompiler_inline_result$jscomp$0 = null;
										break b;
									}
								}
								inRootOrSingleton = JSCompiler_inline_result$jscomp$0.data;
								JSCompiler_inline_result$jscomp$0 = "F!" === inRootOrSingleton || "F" === inRootOrSingleton ? JSCompiler_inline_result$jscomp$0 : null;
							}
							if (JSCompiler_inline_result$jscomp$0) {
								nextHydratableInstance = getNextHydratable(JSCompiler_inline_result$jscomp$0.nextSibling);
								JSCompiler_inline_result = "F!" === JSCompiler_inline_result$jscomp$0.data;
								break a;
							}
						}
						throwOnHydrationMismatch(JSCompiler_inline_result);
					}
					JSCompiler_inline_result = !1;
				}
				JSCompiler_inline_result && (initialStateProp = ssrFormState[0]);
			}
		}
		ssrFormState = mountWorkInProgressHook();
		ssrFormState.memoizedState = ssrFormState.baseState = initialStateProp;
		JSCompiler_inline_result = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: actionStateReducer,
			lastRenderedState: initialStateProp
		};
		ssrFormState.queue = JSCompiler_inline_result;
		ssrFormState = dispatchSetState.bind(null, currentlyRenderingFiber, JSCompiler_inline_result);
		JSCompiler_inline_result.dispatch = ssrFormState;
		JSCompiler_inline_result = mountStateImpl(!1);
		inRootOrSingleton = dispatchOptimisticSetState.bind(null, currentlyRenderingFiber, !1, JSCompiler_inline_result.queue);
		JSCompiler_inline_result = mountWorkInProgressHook();
		JSCompiler_inline_result$jscomp$0 = {
			state: initialStateProp,
			dispatch: null,
			action,
			pending: null
		};
		JSCompiler_inline_result.queue = JSCompiler_inline_result$jscomp$0;
		ssrFormState = dispatchActionState.bind(null, currentlyRenderingFiber, JSCompiler_inline_result$jscomp$0, inRootOrSingleton, ssrFormState);
		JSCompiler_inline_result$jscomp$0.dispatch = ssrFormState;
		JSCompiler_inline_result.memoizedState = action;
		return [
			initialStateProp,
			ssrFormState,
			!1
		];
	}
	function updateActionState(action) {
		return updateActionStateImpl(updateWorkInProgressHook(), currentHook, action);
	}
	function updateActionStateImpl(stateHook, currentStateHook, action) {
		currentStateHook = updateReducerImpl(stateHook, currentStateHook, actionStateReducer)[0];
		stateHook = updateReducer(basicStateReducer)[0];
		if ("object" === typeof currentStateHook && null !== currentStateHook && "function" === typeof currentStateHook.then) try {
			var state = useThenable(currentStateHook);
		} catch (x) {
			if (x === SuspenseException) throw SuspenseActionException;
			throw x;
		}
		else state = currentStateHook;
		currentStateHook = updateWorkInProgressHook();
		var actionQueue = currentStateHook.queue, dispatch = actionQueue.dispatch;
		action !== currentStateHook.memoizedState && (currentlyRenderingFiber.flags |= 2048, pushSimpleEffect(9, { destroy: void 0 }, actionStateActionEffect.bind(null, actionQueue, action), null));
		return [
			state,
			dispatch,
			stateHook
		];
	}
	function actionStateActionEffect(actionQueue, action) {
		actionQueue.action = action;
	}
	function rerenderActionState(action) {
		var stateHook = updateWorkInProgressHook(), currentStateHook = currentHook;
		if (null !== currentStateHook) return updateActionStateImpl(stateHook, currentStateHook, action);
		updateWorkInProgressHook();
		stateHook = stateHook.memoizedState;
		currentStateHook = updateWorkInProgressHook();
		var dispatch = currentStateHook.queue.dispatch;
		currentStateHook.memoizedState = action;
		return [
			stateHook,
			dispatch,
			!1
		];
	}
	function pushSimpleEffect(tag, inst, create, deps) {
		tag = {
			tag,
			create,
			deps,
			inst,
			next: null
		};
		inst = currentlyRenderingFiber.updateQueue;
		null === inst && (inst = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = inst);
		create = inst.lastEffect;
		null === create ? inst.lastEffect = tag.next = tag : (deps = create.next, create.next = tag, tag.next = deps, inst.lastEffect = tag);
		return tag;
	}
	function updateRef() {
		return updateWorkInProgressHook().memoizedState;
	}
	function mountEffectImpl(fiberFlags, hookFlags, create, deps) {
		var hook = mountWorkInProgressHook();
		currentlyRenderingFiber.flags |= fiberFlags;
		hook.memoizedState = pushSimpleEffect(1 | hookFlags, { destroy: void 0 }, create, void 0 === deps ? null : deps);
	}
	function updateEffectImpl(fiberFlags, hookFlags, create, deps) {
		var hook = updateWorkInProgressHook();
		deps = void 0 === deps ? null : deps;
		var inst = hook.memoizedState.inst;
		null !== currentHook && null !== deps && areHookInputsEqual(deps, currentHook.memoizedState.deps) ? hook.memoizedState = pushSimpleEffect(hookFlags, inst, create, deps) : (currentlyRenderingFiber.flags |= fiberFlags, hook.memoizedState = pushSimpleEffect(1 | hookFlags, inst, create, deps));
	}
	function mountEffect(create, deps) {
		mountEffectImpl(8390656, 8, create, deps);
	}
	function updateEffect(create, deps) {
		updateEffectImpl(2048, 8, create, deps);
	}
	function useEffectEventImpl(payload) {
		currentlyRenderingFiber.flags |= 4;
		var componentUpdateQueue = currentlyRenderingFiber.updateQueue;
		if (null === componentUpdateQueue) componentUpdateQueue = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = componentUpdateQueue, componentUpdateQueue.events = [payload];
		else {
			var events = componentUpdateQueue.events;
			null === events ? componentUpdateQueue.events = [payload] : events.push(payload);
		}
	}
	function updateEvent(callback) {
		var ref = updateWorkInProgressHook().memoizedState;
		useEffectEventImpl({
			ref,
			nextImpl: callback
		});
		return function() {
			if (0 !== (executionContext & 2)) throw Error(formatProdErrorMessage(440));
			return ref.impl.apply(void 0, arguments);
		};
	}
	function updateInsertionEffect(create, deps) {
		return updateEffectImpl(4, 2, create, deps);
	}
	function updateLayoutEffect(create, deps) {
		return updateEffectImpl(4, 4, create, deps);
	}
	function imperativeHandleEffect(create, ref) {
		if ("function" === typeof ref) {
			create = create();
			var refCleanup = ref(create);
			return function() {
				"function" === typeof refCleanup ? refCleanup() : ref(null);
			};
		}
		if (null !== ref && void 0 !== ref) return create = create(), ref.current = create, function() {
			ref.current = null;
		};
	}
	function updateImperativeHandle(ref, create, deps) {
		deps = null !== deps && void 0 !== deps ? deps.concat([ref]) : null;
		updateEffectImpl(4, 4, imperativeHandleEffect.bind(null, create, ref), deps);
	}
	function mountDebugValue() {}
	function updateCallback(callback, deps) {
		var hook = updateWorkInProgressHook();
		deps = void 0 === deps ? null : deps;
		var prevState = hook.memoizedState;
		if (null !== deps && areHookInputsEqual(deps, prevState[1])) return prevState[0];
		hook.memoizedState = [callback, deps];
		return callback;
	}
	function updateMemo(nextCreate, deps) {
		var hook = updateWorkInProgressHook();
		deps = void 0 === deps ? null : deps;
		var prevState = hook.memoizedState;
		if (null !== deps && areHookInputsEqual(deps, prevState[1])) return prevState[0];
		prevState = nextCreate();
		if (shouldDoubleInvokeUserFnsInHooksDEV) {
			setIsStrictModeForDevtools(!0);
			try {
				nextCreate();
			} finally {
				setIsStrictModeForDevtools(!1);
			}
		}
		hook.memoizedState = [prevState, deps];
		return prevState;
	}
	function mountDeferredValueImpl(hook, value, initialValue) {
		if (void 0 === initialValue || 0 !== (renderLanes & 0x40000000) && 0 === (workInProgressRootRenderLanes & 261930)) return hook.memoizedState = value;
		hook.memoizedState = initialValue;
		hook = requestDeferredLane();
		currentlyRenderingFiber.lanes |= hook;
		workInProgressRootSkippedLanes |= hook;
		return initialValue;
	}
	function updateDeferredValueImpl(hook, prevValue, value, initialValue) {
		if (objectIs(value, prevValue)) return value;
		if (null !== currentTreeHiddenStackCursor.current) return hook = mountDeferredValueImpl(hook, value, initialValue), objectIs(hook, prevValue) || (didReceiveUpdate = !0), hook;
		if (0 === (renderLanes & 106) || 0 !== (renderLanes & 0x40000000) && 0 === (workInProgressRootRenderLanes & 261930)) return didReceiveUpdate = !0, hook.memoizedState = value;
		hook = requestDeferredLane();
		currentlyRenderingFiber.lanes |= hook;
		workInProgressRootSkippedLanes |= hook;
		return prevValue;
	}
	function startTransition(fiber, queue, pendingState, finishedState, callback) {
		var previousPriority = ReactDOMSharedInternals.p;
		ReactDOMSharedInternals.p = 0 !== previousPriority && 8 > previousPriority ? previousPriority : 8;
		var prevTransition = ReactSharedInternals.T, currentTransition = {};
		currentTransition.types = null !== prevTransition ? prevTransition.types : null;
		ReactSharedInternals.T = currentTransition;
		dispatchOptimisticSetState(fiber, !1, queue, pendingState);
		try {
			var returnValue = callback(), onStartTransitionFinish = ReactSharedInternals.S;
			null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
			if (null !== returnValue && "object" === typeof returnValue && "function" === typeof returnValue.then) dispatchSetStateInternal(fiber, queue, chainThenableValue(returnValue, finishedState), requestUpdateLane(fiber));
			else dispatchSetStateInternal(fiber, queue, finishedState, requestUpdateLane(fiber));
		} catch (error) {
			dispatchSetStateInternal(fiber, queue, {
				then: function() {},
				status: "rejected",
				reason: error
			}, requestUpdateLane());
		} finally {
			ReactDOMSharedInternals.p = previousPriority, null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
		}
	}
	function noop() {}
	function startHostTransition(formFiber, pendingState, action, formData) {
		if (5 !== formFiber.tag) throw Error(formatProdErrorMessage(476));
		startTransition(formFiber, ensureFormComponentIsStateful(formFiber).queue, pendingState, sharedNotPendingObject, null === action ? noop : function() {
			requestFormReset$1(formFiber);
			return action(formData);
		});
	}
	function ensureFormComponentIsStateful(formFiber) {
		var existingStateHook = formFiber.memoizedState;
		if (null !== existingStateHook) return existingStateHook;
		existingStateHook = {
			memoizedState: sharedNotPendingObject,
			baseState: sharedNotPendingObject,
			baseQueue: null,
			queue: {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: basicStateReducer,
				lastRenderedState: sharedNotPendingObject
			},
			next: null
		};
		var initialResetState = {};
		existingStateHook.next = {
			memoizedState: initialResetState,
			baseState: initialResetState,
			baseQueue: null,
			queue: {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: basicStateReducer,
				lastRenderedState: initialResetState
			},
			next: null
		};
		formFiber.memoizedState = existingStateHook;
		formFiber = formFiber.alternate;
		null !== formFiber && (formFiber.memoizedState = existingStateHook);
		return existingStateHook;
	}
	function requestFormReset$1(formFiber) {
		var stateHook = ensureFormComponentIsStateful(formFiber);
		null === stateHook.next && (stateHook = formFiber.alternate.memoizedState);
		dispatchSetStateInternal(formFiber, stateHook.next.queue, {}, requestUpdateLane());
	}
	function useHostTransitionStatus() {
		return readContext(HostTransitionContext);
	}
	function updateId() {
		return updateWorkInProgressHook().memoizedState;
	}
	function updateRefresh() {
		return updateWorkInProgressHook().memoizedState;
	}
	function refreshCache(fiber) {
		for (var provider = fiber.return; null !== provider;) {
			switch (provider.tag) {
				case 24:
				case 3:
					var lane = requestUpdateLane();
					fiber = createUpdate(lane);
					var root$73 = enqueueUpdate(provider, fiber, lane);
					null !== root$73 && (scheduleUpdateOnFiber(root$73, provider, lane), entangleTransitions(root$73, provider, lane));
					provider = { cache: createCache() };
					fiber.payload = provider;
					return;
			}
			provider = provider.return;
		}
	}
	function dispatchReducerAction(fiber, queue, action) {
		var lane = requestUpdateLane();
		action = {
			lane,
			revertLane: 0,
			gesture: null,
			action,
			hasEagerState: !1,
			eagerState: null,
			next: null
		};
		isRenderPhaseUpdate(fiber) ? enqueueRenderPhaseUpdate(queue, action) : (action = enqueueConcurrentHookUpdate(fiber, queue, action, lane), null !== action && (scheduleUpdateOnFiber(action, fiber, lane), entangleTransitionUpdate(action, queue, lane)));
	}
	function dispatchSetState(fiber, queue, action) {
		dispatchSetStateInternal(fiber, queue, action, requestUpdateLane());
	}
	function dispatchSetStateInternal(fiber, queue, action, lane) {
		var update = {
			lane,
			revertLane: 0,
			gesture: null,
			action,
			hasEagerState: !1,
			eagerState: null,
			next: null
		};
		if (isRenderPhaseUpdate(fiber)) enqueueRenderPhaseUpdate(queue, update);
		else {
			var alternate = fiber.alternate;
			if (0 === fiber.lanes && (null === alternate || 0 === alternate.lanes) && (alternate = queue.lastRenderedReducer, null !== alternate)) try {
				var currentState = queue.lastRenderedState, eagerState = alternate(currentState, action);
				update.hasEagerState = !0;
				update.eagerState = eagerState;
				if (objectIs(eagerState, currentState)) return enqueueUpdate$1(fiber, queue, update, 0), null === workInProgressRoot && finishQueueingConcurrentUpdates(), !1;
			} catch (error) {}
			action = enqueueConcurrentHookUpdate(fiber, queue, update, lane);
			if (null !== action) return scheduleUpdateOnFiber(action, fiber, lane), entangleTransitionUpdate(action, queue, lane), !0;
		}
		return !1;
	}
	function dispatchOptimisticSetState(fiber, throwIfDuringRender, queue, action) {
		action = {
			lane: 2,
			revertLane: requestTransitionLane(),
			gesture: null,
			action,
			hasEagerState: !1,
			eagerState: null,
			next: null
		};
		if (isRenderPhaseUpdate(fiber)) {
			if (throwIfDuringRender) throw Error(formatProdErrorMessage(479));
		} else throwIfDuringRender = enqueueConcurrentHookUpdate(fiber, queue, action, 2), null !== throwIfDuringRender && scheduleUpdateOnFiber(throwIfDuringRender, fiber, 2);
	}
	function isRenderPhaseUpdate(fiber) {
		var alternate = fiber.alternate;
		return fiber === currentlyRenderingFiber || null !== alternate && alternate === currentlyRenderingFiber;
	}
	function enqueueRenderPhaseUpdate(queue, update) {
		didScheduleRenderPhaseUpdateDuringThisPass = didScheduleRenderPhaseUpdate = !0;
		var pending = queue.pending;
		null === pending ? update.next = update : (update.next = pending.next, pending.next = update);
		queue.pending = update;
	}
	function entangleTransitionUpdate(root, queue, lane) {
		if (0 !== (lane & 4194048)) {
			var queueLanes = queue.lanes;
			queueLanes &= root.pendingLanes;
			lane |= queueLanes;
			queue.lanes = lane;
			markRootEntangled(root, lane);
		}
	}
	var ContextOnlyDispatcher = {
		readContext,
		use,
		useCallback: throwInvalidHookError,
		useContext: throwInvalidHookError,
		useEffect: throwInvalidHookError,
		useImperativeHandle: throwInvalidHookError,
		useLayoutEffect: throwInvalidHookError,
		useInsertionEffect: throwInvalidHookError,
		useMemo: throwInvalidHookError,
		useReducer: throwInvalidHookError,
		useRef: throwInvalidHookError,
		useState: throwInvalidHookError,
		useDebugValue: throwInvalidHookError,
		useDeferredValue: throwInvalidHookError,
		useTransition: throwInvalidHookError,
		useSyncExternalStore: throwInvalidHookError,
		useId: throwInvalidHookError,
		useHostTransitionStatus: throwInvalidHookError,
		useFormState: throwInvalidHookError,
		useActionState: throwInvalidHookError,
		useOptimistic: throwInvalidHookError,
		useMemoCache: throwInvalidHookError,
		useCacheRefresh: throwInvalidHookError,
		useEffectEvent: throwInvalidHookError
	}, HooksDispatcherOnMount = {
		readContext,
		use,
		useCallback: function(callback, deps) {
			mountWorkInProgressHook().memoizedState = [callback, void 0 === deps ? null : deps];
			return callback;
		},
		useContext: readContext,
		useEffect: mountEffect,
		useImperativeHandle: function(ref, create, deps) {
			deps = null !== deps && void 0 !== deps ? deps.concat([ref]) : null;
			mountEffectImpl(4194308, 4, imperativeHandleEffect.bind(null, create, ref), deps);
		},
		useLayoutEffect: function(create, deps) {
			return mountEffectImpl(4194308, 4, create, deps);
		},
		useInsertionEffect: function(create, deps) {
			mountEffectImpl(4, 2, create, deps);
		},
		useMemo: function(nextCreate, deps) {
			var hook = mountWorkInProgressHook();
			deps = void 0 === deps ? null : deps;
			var nextValue = nextCreate();
			if (shouldDoubleInvokeUserFnsInHooksDEV) {
				setIsStrictModeForDevtools(!0);
				try {
					nextCreate();
				} finally {
					setIsStrictModeForDevtools(!1);
				}
			}
			hook.memoizedState = [nextValue, deps];
			return nextValue;
		},
		useReducer: function(reducer, initialArg, init) {
			var hook = mountWorkInProgressHook();
			if (void 0 !== init) {
				var initialState = init(initialArg);
				if (shouldDoubleInvokeUserFnsInHooksDEV) {
					setIsStrictModeForDevtools(!0);
					try {
						init(initialArg);
					} finally {
						setIsStrictModeForDevtools(!1);
					}
				}
			} else initialState = initialArg;
			hook.memoizedState = hook.baseState = initialState;
			reducer = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: reducer,
				lastRenderedState: initialState
			};
			hook.queue = reducer;
			reducer = reducer.dispatch = dispatchReducerAction.bind(null, currentlyRenderingFiber, reducer);
			return [hook.memoizedState, reducer];
		},
		useRef: function(initialValue) {
			var hook = mountWorkInProgressHook();
			initialValue = { current: initialValue };
			return hook.memoizedState = initialValue;
		},
		useState: function(initialState) {
			initialState = mountStateImpl(initialState);
			var queue = initialState.queue, dispatch = dispatchSetState.bind(null, currentlyRenderingFiber, queue);
			queue.dispatch = dispatch;
			return [initialState.memoizedState, dispatch];
		},
		useDebugValue: mountDebugValue,
		useDeferredValue: function(value, initialValue) {
			return mountDeferredValueImpl(mountWorkInProgressHook(), value, initialValue);
		},
		useTransition: function() {
			var stateHook = mountStateImpl(!1);
			stateHook = startTransition.bind(null, currentlyRenderingFiber, stateHook.queue, !0, !1);
			mountWorkInProgressHook().memoizedState = stateHook;
			return [!1, stateHook];
		},
		useSyncExternalStore: function(subscribe, getSnapshot, getServerSnapshot) {
			var fiber = currentlyRenderingFiber, hook = mountWorkInProgressHook();
			if (isHydrating) {
				if (void 0 === getServerSnapshot) throw Error(formatProdErrorMessage(407));
				getServerSnapshot = getServerSnapshot();
			} else {
				getServerSnapshot = getSnapshot();
				if (null === workInProgressRoot) throw Error(formatProdErrorMessage(349));
				0 !== (workInProgressRootRenderLanes & 127) || pushStoreConsistencyCheck(fiber, getSnapshot, getServerSnapshot);
			}
			hook.memoizedState = getServerSnapshot;
			var inst = {
				value: getServerSnapshot,
				getSnapshot
			};
			hook.queue = inst;
			mountEffect(subscribeToStore.bind(null, fiber, inst, subscribe), [subscribe]);
			fiber.flags |= 2048;
			pushSimpleEffect(9, { destroy: void 0 }, updateStoreInstance.bind(null, fiber, inst, getServerSnapshot, getSnapshot), null);
			return getServerSnapshot;
		},
		useId: function() {
			var hook = mountWorkInProgressHook(), identifierPrefix = workInProgressRoot.identifierPrefix;
			if (isHydrating) {
				var JSCompiler_inline_result = treeContextOverflow;
				var idWithLeadingBit = treeContextId;
				JSCompiler_inline_result = (idWithLeadingBit & ~(1 << 32 - clz32(idWithLeadingBit) - 1)).toString(32) + JSCompiler_inline_result;
				identifierPrefix = "_" + identifierPrefix + "R_" + JSCompiler_inline_result;
				JSCompiler_inline_result = localIdCounter++;
				0 < JSCompiler_inline_result && (identifierPrefix += "H" + JSCompiler_inline_result.toString(32));
				identifierPrefix += "_";
			} else JSCompiler_inline_result = globalClientIdCounter++, identifierPrefix = "_" + identifierPrefix + "r_" + JSCompiler_inline_result.toString(32) + "_";
			return hook.memoizedState = identifierPrefix;
		},
		useHostTransitionStatus,
		useFormState: mountActionState,
		useActionState: mountActionState,
		useOptimistic: function(passthrough) {
			var hook = mountWorkInProgressHook();
			hook.memoizedState = hook.baseState = passthrough;
			var queue = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: null,
				lastRenderedState: null
			};
			hook.queue = queue;
			hook = dispatchOptimisticSetState.bind(null, currentlyRenderingFiber, !0, queue);
			queue.dispatch = hook;
			return [passthrough, hook];
		},
		useMemoCache,
		useCacheRefresh: function() {
			return mountWorkInProgressHook().memoizedState = refreshCache.bind(null, currentlyRenderingFiber);
		},
		useEffectEvent: function(callback) {
			var hook = mountWorkInProgressHook(), ref = { impl: callback };
			hook.memoizedState = ref;
			return function() {
				if (0 !== (executionContext & 2)) throw Error(formatProdErrorMessage(440));
				return ref.impl.apply(void 0, arguments);
			};
		}
	}, HooksDispatcherOnUpdate = {
		readContext,
		use,
		useCallback: updateCallback,
		useContext: readContext,
		useEffect: updateEffect,
		useImperativeHandle: updateImperativeHandle,
		useInsertionEffect: updateInsertionEffect,
		useLayoutEffect: updateLayoutEffect,
		useMemo: updateMemo,
		useReducer: updateReducer,
		useRef: updateRef,
		useState: function() {
			return updateReducer(basicStateReducer);
		},
		useDebugValue: mountDebugValue,
		useDeferredValue: function(value, initialValue) {
			return updateDeferredValueImpl(updateWorkInProgressHook(), currentHook.memoizedState, value, initialValue);
		},
		useTransition: function() {
			var booleanOrThenable = updateReducer(basicStateReducer)[0], start = updateWorkInProgressHook().memoizedState;
			return ["boolean" === typeof booleanOrThenable ? booleanOrThenable : useThenable(booleanOrThenable), start];
		},
		useSyncExternalStore: updateSyncExternalStore,
		useId: updateId,
		useHostTransitionStatus,
		useFormState: updateActionState,
		useActionState: updateActionState,
		useOptimistic: function(passthrough, reducer) {
			return updateOptimisticImpl(updateWorkInProgressHook(), currentHook, passthrough, reducer);
		},
		useMemoCache,
		useCacheRefresh: updateRefresh,
		useEffectEvent: updateEvent
	}, HooksDispatcherOnRerender = {
		readContext,
		use,
		useCallback: updateCallback,
		useContext: readContext,
		useEffect: updateEffect,
		useImperativeHandle: updateImperativeHandle,
		useInsertionEffect: updateInsertionEffect,
		useLayoutEffect: updateLayoutEffect,
		useMemo: updateMemo,
		useReducer: rerenderReducer,
		useRef: updateRef,
		useState: function() {
			return rerenderReducer(basicStateReducer);
		},
		useDebugValue: mountDebugValue,
		useDeferredValue: function(value, initialValue) {
			var hook = updateWorkInProgressHook();
			return null === currentHook ? mountDeferredValueImpl(hook, value, initialValue) : updateDeferredValueImpl(hook, currentHook.memoizedState, value, initialValue);
		},
		useTransition: function() {
			var booleanOrThenable = rerenderReducer(basicStateReducer)[0], start = updateWorkInProgressHook().memoizedState;
			return ["boolean" === typeof booleanOrThenable ? booleanOrThenable : useThenable(booleanOrThenable), start];
		},
		useSyncExternalStore: updateSyncExternalStore,
		useId: updateId,
		useHostTransitionStatus,
		useFormState: rerenderActionState,
		useActionState: rerenderActionState,
		useOptimistic: function(passthrough, reducer) {
			var hook = updateWorkInProgressHook();
			if (null !== currentHook) return updateOptimisticImpl(hook, currentHook, passthrough, reducer);
			hook.baseState = passthrough;
			return [passthrough, hook.queue.dispatch];
		},
		useMemoCache,
		useCacheRefresh: updateRefresh,
		useEffectEvent: updateEvent
	};
	function applyDerivedStateFromProps(workInProgress, ctor, getDerivedStateFromProps, nextProps) {
		ctor = workInProgress.memoizedState;
		getDerivedStateFromProps = getDerivedStateFromProps(nextProps, ctor);
		getDerivedStateFromProps = null === getDerivedStateFromProps || void 0 === getDerivedStateFromProps ? ctor : assign({}, ctor, getDerivedStateFromProps);
		workInProgress.memoizedState = getDerivedStateFromProps;
		0 === workInProgress.lanes && (workInProgress.updateQueue.baseState = getDerivedStateFromProps);
	}
	var classComponentUpdater = {
		enqueueSetState: function(inst, payload, callback) {
			inst = inst._reactInternals;
			var lane = requestUpdateLane(), update = createUpdate(lane);
			update.payload = payload;
			void 0 !== callback && null !== callback && (update.callback = callback);
			payload = enqueueUpdate(inst, update, lane);
			null !== payload && (scheduleUpdateOnFiber(payload, inst, lane), entangleTransitions(payload, inst, lane));
		},
		enqueueReplaceState: function(inst, payload, callback) {
			inst = inst._reactInternals;
			var lane = requestUpdateLane(), update = createUpdate(lane);
			update.tag = 1;
			update.payload = payload;
			void 0 !== callback && null !== callback && (update.callback = callback);
			payload = enqueueUpdate(inst, update, lane);
			null !== payload && (scheduleUpdateOnFiber(payload, inst, lane), entangleTransitions(payload, inst, lane));
		},
		enqueueForceUpdate: function(inst, callback) {
			inst = inst._reactInternals;
			var lane = requestUpdateLane(), update = createUpdate(lane);
			update.tag = 2;
			void 0 !== callback && null !== callback && (update.callback = callback);
			callback = enqueueUpdate(inst, update, lane);
			null !== callback && (scheduleUpdateOnFiber(callback, inst, lane), entangleTransitions(callback, inst, lane));
		}
	};
	function checkShouldComponentUpdate(workInProgress, ctor, oldProps, newProps, oldState, newState, nextContext) {
		workInProgress = workInProgress.stateNode;
		return "function" === typeof workInProgress.shouldComponentUpdate ? workInProgress.shouldComponentUpdate(newProps, newState, nextContext) : ctor.prototype && ctor.prototype.isPureReactComponent ? !shallowEqual(oldProps, newProps) || !shallowEqual(oldState, newState) : !0;
	}
	function callComponentWillReceiveProps(workInProgress, instance, newProps, nextContext) {
		workInProgress = instance.state;
		"function" === typeof instance.componentWillReceiveProps && instance.componentWillReceiveProps(newProps, nextContext);
		"function" === typeof instance.UNSAFE_componentWillReceiveProps && instance.UNSAFE_componentWillReceiveProps(newProps, nextContext);
		instance.state !== workInProgress && classComponentUpdater.enqueueReplaceState(instance, instance.state, null);
	}
	function resolveClassComponentProps(Component, baseProps) {
		var newProps = baseProps;
		if ("ref" in baseProps) {
			newProps = {};
			for (var propName in baseProps) "ref" !== propName && (newProps[propName] = baseProps[propName]);
		}
		if (Component = Component.defaultProps) {
			newProps === baseProps && (newProps = assign({}, newProps));
			for (var propName$77 in Component) void 0 === newProps[propName$77] && (newProps[propName$77] = Component[propName$77]);
		}
		return newProps;
	}
	function defaultOnUncaughtError(error) {
		reportGlobalError(error);
	}
	function defaultOnCaughtError(error) {
		console.error(error);
	}
	function defaultOnRecoverableError(error) {
		reportGlobalError(error);
	}
	function logUncaughtError(root, errorInfo) {
		try {
			(0, root.onUncaughtError)(errorInfo.value, { componentStack: errorInfo.stack });
		} catch (e$78) {
			setTimeout(function() {
				throw e$78;
			});
		}
	}
	function logCaughtError(root, boundary, errorInfo) {
		try {
			(0, root.onCaughtError)(errorInfo.value, {
				componentStack: errorInfo.stack,
				errorBoundary: 1 === boundary.tag ? boundary.stateNode : null
			});
		} catch (e$79) {
			setTimeout(function() {
				throw e$79;
			});
		}
	}
	function createRootErrorUpdate(root, errorInfo, lane) {
		lane = createUpdate(lane);
		lane.tag = 3;
		lane.payload = { element: null };
		lane.callback = function() {
			logUncaughtError(root, errorInfo);
		};
		return lane;
	}
	function createClassErrorUpdate(lane) {
		lane = createUpdate(lane);
		lane.tag = 3;
		return lane;
	}
	function initializeClassErrorUpdate(update, root, fiber, errorInfo) {
		var getDerivedStateFromError = fiber.type.getDerivedStateFromError;
		if ("function" === typeof getDerivedStateFromError) {
			var error = errorInfo.value;
			update.payload = function() {
				return getDerivedStateFromError(error);
			};
			update.callback = function() {
				logCaughtError(root, fiber, errorInfo);
			};
		}
		var inst = fiber.stateNode;
		null !== inst && "function" === typeof inst.componentDidCatch && (update.callback = function() {
			logCaughtError(root, fiber, errorInfo);
			"function" !== typeof getDerivedStateFromError && (null === legacyErrorBoundariesThatAlreadyFailed ? legacyErrorBoundariesThatAlreadyFailed = /* @__PURE__ */ new Set([this]) : legacyErrorBoundariesThatAlreadyFailed.add(this));
			var stack = errorInfo.stack;
			this.componentDidCatch(errorInfo.value, { componentStack: null !== stack ? stack : "" });
		});
	}
	function throwException(root, returnFiber, sourceFiber, value, rootRenderLanes) {
		sourceFiber.flags |= 32768;
		if (null !== value && "object" === typeof value && "function" === typeof value.then) {
			returnFiber = sourceFiber.alternate;
			null !== returnFiber && propagateParentContextChanges(returnFiber, sourceFiber, rootRenderLanes, !0);
			sourceFiber = suspenseHandlerStackCursor.current;
			if (null !== sourceFiber) {
				switch (sourceFiber.tag) {
					case 31:
					case 13:
					case 19: return null === shellBoundary ? renderDidSuspendDelayIfPossible() : null === sourceFiber.alternate && 0 === workInProgressRootExitStatus && (workInProgressRootExitStatus = 3), sourceFiber.flags &= -257, sourceFiber.flags |= 65536, sourceFiber.lanes = rootRenderLanes, value === noopSuspenseyCommitThenable ? sourceFiber.flags |= 16384 : (returnFiber = sourceFiber.updateQueue, null === returnFiber ? sourceFiber.updateQueue = /* @__PURE__ */ new Set([value]) : returnFiber.add(value), attachPingListener(root, value, rootRenderLanes)), !1;
					case 22: return sourceFiber.flags |= 65536, value === noopSuspenseyCommitThenable ? sourceFiber.flags |= 16384 : (returnFiber = sourceFiber.updateQueue, null === returnFiber ? (returnFiber = {
						transitions: null,
						markerInstances: null,
						retryQueue: /* @__PURE__ */ new Set([value])
					}, sourceFiber.updateQueue = returnFiber) : (sourceFiber = returnFiber.retryQueue, null === sourceFiber ? returnFiber.retryQueue = /* @__PURE__ */ new Set([value]) : sourceFiber.add(value)), attachPingListener(root, value, rootRenderLanes)), !1;
				}
				throw Error(formatProdErrorMessage(435, sourceFiber.tag));
			}
			attachPingListener(root, value, rootRenderLanes);
			renderDidSuspendDelayIfPossible();
			return !1;
		}
		if (isHydrating) return returnFiber = suspenseHandlerStackCursor.current, null !== returnFiber ? (0 === (returnFiber.flags & 65536) && (returnFiber.flags |= 256), returnFiber.flags |= 65536, returnFiber.lanes = rootRenderLanes, value !== HydrationMismatchException && (root = Error(formatProdErrorMessage(422), { cause: value }), queueHydrationError(createCapturedValueAtFiber(root, sourceFiber)))) : (value !== HydrationMismatchException && (returnFiber = Error(formatProdErrorMessage(423), { cause: value }), queueHydrationError(createCapturedValueAtFiber(returnFiber, sourceFiber))), root = root.current.alternate, root.flags |= 65536, rootRenderLanes &= -rootRenderLanes, root.lanes |= rootRenderLanes, value = createCapturedValueAtFiber(value, sourceFiber), rootRenderLanes = createRootErrorUpdate(root.stateNode, value, rootRenderLanes), enqueueCapturedUpdate(root, rootRenderLanes), 4 !== workInProgressRootExitStatus && (workInProgressRootExitStatus = 2)), !1;
		var wrapperError = Error(formatProdErrorMessage(520), { cause: value });
		wrapperError = createCapturedValueAtFiber(wrapperError, sourceFiber);
		null === workInProgressRootConcurrentErrors ? workInProgressRootConcurrentErrors = [wrapperError] : workInProgressRootConcurrentErrors.push(wrapperError);
		4 !== workInProgressRootExitStatus && (workInProgressRootExitStatus = 2);
		if (null === returnFiber) return !0;
		value = createCapturedValueAtFiber(value, sourceFiber);
		sourceFiber = returnFiber;
		do {
			switch (sourceFiber.tag) {
				case 3: return sourceFiber.flags |= 65536, root = rootRenderLanes & -rootRenderLanes, sourceFiber.lanes |= root, root = createRootErrorUpdate(sourceFiber.stateNode, value, root), enqueueCapturedUpdate(sourceFiber, root), !1;
				case 1:
					returnFiber = sourceFiber.type;
					wrapperError = sourceFiber.stateNode;
					if (0 === (sourceFiber.flags & 128) && ("function" === typeof returnFiber.getDerivedStateFromError || null !== wrapperError && "function" === typeof wrapperError.componentDidCatch && (null === legacyErrorBoundariesThatAlreadyFailed || !legacyErrorBoundariesThatAlreadyFailed.has(wrapperError)))) return sourceFiber.flags |= 65536, rootRenderLanes &= -rootRenderLanes, sourceFiber.lanes |= rootRenderLanes, rootRenderLanes = createClassErrorUpdate(rootRenderLanes), initializeClassErrorUpdate(rootRenderLanes, root, sourceFiber, value), enqueueCapturedUpdate(sourceFiber, rootRenderLanes), !1;
					break;
				case 22: if (null !== sourceFiber.memoizedState) return sourceFiber.flags |= 65536, !1;
			}
			sourceFiber = sourceFiber.return;
		} while (null !== sourceFiber);
		return !1;
	}
	var SelectiveHydrationException = Error(formatProdErrorMessage(461)), didReceiveUpdate = !1;
	function reconcileChildren(current, workInProgress, nextChildren, renderLanes) {
		workInProgress.child = null === current ? mountChildFibers(workInProgress, null, nextChildren, renderLanes) : reconcileChildFibers(workInProgress, current.child, nextChildren, renderLanes);
	}
	function updateForwardRef(current, workInProgress, Component, nextProps, renderLanes) {
		Component = Component.render;
		var ref = workInProgress.ref;
		if ("ref" in nextProps) {
			var propsWithoutRef = {};
			for (var key in nextProps) "ref" !== key && (propsWithoutRef[key] = nextProps[key]);
		} else propsWithoutRef = nextProps;
		prepareToReadContext(workInProgress);
		nextProps = renderWithHooks(current, workInProgress, Component, propsWithoutRef, ref, renderLanes);
		key = checkDidRenderIdHook();
		if (null !== current && !didReceiveUpdate) return bailoutHooks(current, workInProgress, renderLanes), bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
		isHydrating && key && pushMaterializedTreeId(workInProgress);
		workInProgress.flags |= 1;
		reconcileChildren(current, workInProgress, nextProps, renderLanes);
		return workInProgress.child;
	}
	function updateMemoComponent(current, workInProgress, Component, nextProps, renderLanes) {
		if (null === current) {
			var type = Component.type;
			if ("function" === typeof type && !shouldConstruct(type) && void 0 === type.defaultProps && null === Component.compare) return workInProgress.tag = 15, workInProgress.type = type, updateSimpleMemoComponent(current, workInProgress, type, nextProps, renderLanes);
			current = createFiberFromTypeAndProps(Component.type, null, nextProps, workInProgress, workInProgress.mode, renderLanes);
			current.ref = workInProgress.ref;
			current.return = workInProgress;
			return workInProgress.child = current;
		}
		type = current.child;
		if (!checkScheduledUpdateOrContext(current, renderLanes)) {
			var prevProps = type.memoizedProps;
			Component = Component.compare;
			Component = null !== Component ? Component : shallowEqual;
			if (Component(prevProps, nextProps) && current.ref === workInProgress.ref) return bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
		}
		workInProgress.flags |= 1;
		current = createWorkInProgress(type, nextProps);
		current.ref = workInProgress.ref;
		current.return = workInProgress;
		return workInProgress.child = current;
	}
	function updateSimpleMemoComponent(current, workInProgress, Component, nextProps, renderLanes) {
		if (null !== current) {
			var prevProps = current.memoizedProps;
			if (shallowEqual(prevProps, nextProps) && current.ref === workInProgress.ref) if (didReceiveUpdate = !1, workInProgress.pendingProps = nextProps = prevProps, checkScheduledUpdateOrContext(current, renderLanes)) 0 !== (current.flags & 131072) && (didReceiveUpdate = !0);
			else return workInProgress.lanes = current.lanes, bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
		}
		return updateFunctionComponent(current, workInProgress, Component, nextProps, renderLanes);
	}
	function updateOffscreenComponent(current, workInProgress, renderLanes, nextProps) {
		var nextChildren = nextProps.children, prevState = null !== current ? current.memoizedState : null;
		null === current && null === workInProgress.stateNode && (workInProgress.stateNode = {
			_visibility: 1,
			_pendingMarkers: null,
			_retryCache: null,
			_transitions: null
		});
		if ("hidden" === nextProps.mode) {
			if (0 !== (workInProgress.flags & 128)) {
				prevState = null !== prevState ? prevState.baseLanes | renderLanes : renderLanes;
				if (null !== current) {
					nextProps = workInProgress.child = current.child;
					for (nextChildren = 0; null !== nextProps;) nextChildren = nextChildren | nextProps.lanes | nextProps.childLanes, nextProps = nextProps.sibling;
					nextProps = nextChildren & ~prevState;
				} else nextProps = 0, workInProgress.child = null;
				return deferHiddenOffscreenComponent(current, workInProgress, prevState, renderLanes, nextProps);
			}
			if (0 !== (renderLanes & 536870912)) workInProgress.memoizedState = {
				baseLanes: 0,
				cachePool: null
			}, null !== current && pushTransition(workInProgress, null !== prevState ? prevState.cachePool : null), null !== prevState ? pushHiddenContext(workInProgress, prevState) : reuseHiddenContextOnStack(), pushOffscreenSuspenseHandler(workInProgress);
			else return nextProps = workInProgress.lanes = 536870912, deferHiddenOffscreenComponent(current, workInProgress, null !== prevState ? prevState.baseLanes | renderLanes : renderLanes, renderLanes, nextProps);
		} else null !== prevState ? (pushTransition(workInProgress, prevState.cachePool), pushHiddenContext(workInProgress, prevState), reuseSuspenseHandlerOnStack(), workInProgress.memoizedState = null) : (null !== current && pushTransition(workInProgress, null), reuseHiddenContextOnStack(), reuseSuspenseHandlerOnStack());
		reconcileChildren(current, workInProgress, nextChildren, renderLanes);
		return workInProgress.child;
	}
	function bailoutOffscreenComponent(current, workInProgress) {
		null !== current && 22 === current.tag || null !== workInProgress.stateNode || (workInProgress.stateNode = {
			_visibility: 1,
			_pendingMarkers: null,
			_retryCache: null,
			_transitions: null
		});
		return workInProgress.sibling;
	}
	function deferHiddenOffscreenComponent(current, workInProgress, nextBaseLanes, renderLanes, remainingChildLanes) {
		var JSCompiler_inline_result = peekCacheFromPool();
		JSCompiler_inline_result = null === JSCompiler_inline_result ? null : {
			parent: CacheContext._currentValue,
			pool: JSCompiler_inline_result
		};
		workInProgress.memoizedState = {
			baseLanes: nextBaseLanes,
			cachePool: JSCompiler_inline_result
		};
		null !== current && pushTransition(workInProgress, null);
		reuseHiddenContextOnStack();
		pushOffscreenSuspenseHandler(workInProgress);
		null !== current && propagateParentContextChanges(current, workInProgress, renderLanes, !0);
		workInProgress.childLanes = remainingChildLanes;
		return null;
	}
	function mountActivityChildren(workInProgress, nextProps) {
		nextProps = mountWorkInProgressOffscreenFiber({
			mode: nextProps.mode,
			children: nextProps.children
		}, workInProgress.mode);
		nextProps.ref = workInProgress.ref;
		workInProgress.child = nextProps;
		nextProps.return = workInProgress;
		return nextProps;
	}
	function retryActivityComponentWithoutHydrating(current, workInProgress, renderLanes) {
		reconcileChildFibers(workInProgress, current.child, null, renderLanes);
		current = mountActivityChildren(workInProgress, workInProgress.pendingProps);
		current.flags |= 2;
		popSuspenseHandler(workInProgress);
		workInProgress.memoizedState = null;
		return current;
	}
	function updateActivityComponent(current, workInProgress, renderLanes) {
		var nextProps = workInProgress.pendingProps, didSuspend = 0 !== (workInProgress.flags & 128);
		workInProgress.flags &= -129;
		if (null === current) {
			if (isHydrating) {
				if ("hidden" === nextProps.mode) return current = mountActivityChildren(workInProgress, nextProps), workInProgress.lanes = 536870912, current.memoizedState = {
					baseLanes: 0,
					cachePool: null
				}, bailoutOffscreenComponent(null, current);
				pushDehydratedActivitySuspenseHandler(workInProgress);
				(current = nextHydratableInstance) ? (current = canHydrateHydrationBoundary(current, rootOrSingletonContext), current = null !== current && "&" === current.data ? current : null, null !== current && (workInProgress.memoizedState = {
					dehydrated: current,
					treeContext: null !== treeContextProvider ? {
						id: treeContextId,
						overflow: treeContextOverflow
					} : null,
					retryLane: 536870912,
					hydrationErrors: null
				}, renderLanes = createFiberFromDehydratedFragment(current), renderLanes.return = workInProgress, workInProgress.child = renderLanes, hydrationParentFiber = workInProgress, nextHydratableInstance = null)) : current = null;
				if (null === current) throw throwOnHydrationMismatch(workInProgress);
				workInProgress.lanes = 536870912;
				return null;
			}
			return mountActivityChildren(workInProgress, nextProps);
		}
		var prevState = current.memoizedState;
		if (null !== prevState) {
			var dehydrated = prevState.dehydrated;
			pushDehydratedActivitySuspenseHandler(workInProgress);
			if (didSuspend) if (workInProgress.flags & 256) workInProgress.flags &= -257, workInProgress = retryActivityComponentWithoutHydrating(current, workInProgress, renderLanes);
			else if (null !== workInProgress.memoizedState) workInProgress.child = current.child, workInProgress.flags |= 128, workInProgress = null;
			else throw Error(formatProdErrorMessage(558));
			else if (didReceiveUpdate || propagateParentContextChanges(current, workInProgress, renderLanes, !1), didSuspend = 0 !== (renderLanes & current.childLanes), didReceiveUpdate || didSuspend) {
				if (null === currentTreeHiddenStackCursor.current) {
					nextProps = workInProgressRoot;
					if (null !== nextProps && (dehydrated = getBumpedLaneForHydration(nextProps, renderLanes), 0 !== dehydrated && dehydrated !== prevState.retryLane)) throw prevState.retryLane = dehydrated, enqueueConcurrentRenderForLane(current, dehydrated), scheduleUpdateOnFiber(nextProps, current, dehydrated), SelectiveHydrationException;
					renderDidSuspendDelayIfPossible();
				}
				workInProgress = retryActivityComponentWithoutHydrating(current, workInProgress, renderLanes);
			} else current = prevState.treeContext, nextHydratableInstance = getNextHydratable(dehydrated.nextSibling), hydrationParentFiber = workInProgress, isHydrating = !0, hydrationErrors = null, rootOrSingletonContext = !1, null !== current && restoreSuspendedTreeContext(workInProgress, current), workInProgress = mountActivityChildren(workInProgress, nextProps), workInProgress.flags |= 0x8001000;
			return workInProgress;
		}
		current = createWorkInProgress(current.child, {
			mode: nextProps.mode,
			children: nextProps.children
		});
		current.ref = workInProgress.ref;
		workInProgress.child = current;
		current.return = workInProgress;
		return current;
	}
	function markRef(current, workInProgress) {
		var ref = workInProgress.ref;
		if (null === ref) null !== current && null !== current.ref && (workInProgress.flags |= 4194816);
		else {
			if ("function" !== typeof ref && "object" !== typeof ref) throw Error(formatProdErrorMessage(284));
			if (null === current || current.ref !== ref) workInProgress.flags |= 4194816;
		}
	}
	function updateFunctionComponent(current, workInProgress, Component, nextProps, renderLanes) {
		prepareToReadContext(workInProgress);
		Component = renderWithHooks(current, workInProgress, Component, nextProps, void 0, renderLanes);
		nextProps = checkDidRenderIdHook();
		if (null !== current && !didReceiveUpdate) return bailoutHooks(current, workInProgress, renderLanes), bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
		isHydrating && nextProps && pushMaterializedTreeId(workInProgress);
		workInProgress.flags |= 1;
		reconcileChildren(current, workInProgress, Component, renderLanes);
		return workInProgress.child;
	}
	function replayFunctionComponent(current, workInProgress, nextProps, Component, secondArg, renderLanes) {
		prepareToReadContext(workInProgress);
		workInProgress.updateQueue = null;
		nextProps = renderWithHooksAgain(workInProgress, Component, nextProps, secondArg);
		finishRenderingHooks(current);
		Component = checkDidRenderIdHook();
		if (null !== current && !didReceiveUpdate) return bailoutHooks(current, workInProgress, renderLanes), bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
		isHydrating && Component && pushMaterializedTreeId(workInProgress);
		workInProgress.flags |= 1;
		reconcileChildren(current, workInProgress, nextProps, renderLanes);
		return workInProgress.child;
	}
	function updateClassComponent(current, workInProgress, Component, nextProps, renderLanes) {
		prepareToReadContext(workInProgress);
		if (null === workInProgress.stateNode) {
			var context = emptyContextObject, contextType = Component.contextType;
			"object" === typeof contextType && null !== contextType && (context = readContext(contextType));
			context = new Component(nextProps, context);
			workInProgress.memoizedState = null !== context.state && void 0 !== context.state ? context.state : null;
			context.updater = classComponentUpdater;
			workInProgress.stateNode = context;
			context._reactInternals = workInProgress;
			context = workInProgress.stateNode;
			context.props = nextProps;
			context.state = workInProgress.memoizedState;
			context.refs = {};
			initializeUpdateQueue(workInProgress);
			contextType = Component.contextType;
			context.context = "object" === typeof contextType && null !== contextType ? readContext(contextType) : emptyContextObject;
			context.state = workInProgress.memoizedState;
			contextType = Component.getDerivedStateFromProps;
			"function" === typeof contextType && (applyDerivedStateFromProps(workInProgress, Component, contextType, nextProps), context.state = workInProgress.memoizedState);
			"function" === typeof Component.getDerivedStateFromProps || "function" === typeof context.getSnapshotBeforeUpdate || "function" !== typeof context.UNSAFE_componentWillMount && "function" !== typeof context.componentWillMount || (contextType = context.state, "function" === typeof context.componentWillMount && context.componentWillMount(), "function" === typeof context.UNSAFE_componentWillMount && context.UNSAFE_componentWillMount(), contextType !== context.state && classComponentUpdater.enqueueReplaceState(context, context.state, null), processUpdateQueue(workInProgress, nextProps, context, renderLanes), suspendIfUpdateReadFromEntangledAsyncAction(), context.state = workInProgress.memoizedState);
			"function" === typeof context.componentDidMount && (workInProgress.flags |= 4194308);
			nextProps = !0;
		} else if (null === current) {
			context = workInProgress.stateNode;
			var unresolvedOldProps = workInProgress.memoizedProps, oldProps = resolveClassComponentProps(Component, unresolvedOldProps);
			context.props = oldProps;
			var oldContext = context.context, contextType$jscomp$0 = Component.contextType;
			contextType = emptyContextObject;
			"object" === typeof contextType$jscomp$0 && null !== contextType$jscomp$0 && (contextType = readContext(contextType$jscomp$0));
			var getDerivedStateFromProps = Component.getDerivedStateFromProps;
			contextType$jscomp$0 = "function" === typeof getDerivedStateFromProps || "function" === typeof context.getSnapshotBeforeUpdate;
			unresolvedOldProps = workInProgress.pendingProps !== unresolvedOldProps;
			contextType$jscomp$0 || "function" !== typeof context.UNSAFE_componentWillReceiveProps && "function" !== typeof context.componentWillReceiveProps || (unresolvedOldProps || oldContext !== contextType) && callComponentWillReceiveProps(workInProgress, context, nextProps, contextType);
			hasForceUpdate = !1;
			var oldState = workInProgress.memoizedState;
			context.state = oldState;
			processUpdateQueue(workInProgress, nextProps, context, renderLanes);
			suspendIfUpdateReadFromEntangledAsyncAction();
			oldContext = workInProgress.memoizedState;
			unresolvedOldProps || oldState !== oldContext || hasForceUpdate ? ("function" === typeof getDerivedStateFromProps && (applyDerivedStateFromProps(workInProgress, Component, getDerivedStateFromProps, nextProps), oldContext = workInProgress.memoizedState), (oldProps = hasForceUpdate || checkShouldComponentUpdate(workInProgress, Component, oldProps, nextProps, oldState, oldContext, contextType)) ? (contextType$jscomp$0 || "function" !== typeof context.UNSAFE_componentWillMount && "function" !== typeof context.componentWillMount || ("function" === typeof context.componentWillMount && context.componentWillMount(), "function" === typeof context.UNSAFE_componentWillMount && context.UNSAFE_componentWillMount()), "function" === typeof context.componentDidMount && (workInProgress.flags |= 4194308)) : ("function" === typeof context.componentDidMount && (workInProgress.flags |= 4194308), workInProgress.memoizedProps = nextProps, workInProgress.memoizedState = oldContext), context.props = nextProps, context.state = oldContext, context.context = contextType, nextProps = oldProps) : ("function" === typeof context.componentDidMount && (workInProgress.flags |= 4194308), nextProps = !1);
		} else {
			context = workInProgress.stateNode;
			cloneUpdateQueue(current, workInProgress);
			contextType = workInProgress.memoizedProps;
			contextType$jscomp$0 = resolveClassComponentProps(Component, contextType);
			context.props = contextType$jscomp$0;
			getDerivedStateFromProps = workInProgress.pendingProps;
			oldState = context.context;
			oldContext = Component.contextType;
			oldProps = emptyContextObject;
			"object" === typeof oldContext && null !== oldContext && (oldProps = readContext(oldContext));
			unresolvedOldProps = Component.getDerivedStateFromProps;
			(oldContext = "function" === typeof unresolvedOldProps || "function" === typeof context.getSnapshotBeforeUpdate) || "function" !== typeof context.UNSAFE_componentWillReceiveProps && "function" !== typeof context.componentWillReceiveProps || (contextType !== getDerivedStateFromProps || oldState !== oldProps) && callComponentWillReceiveProps(workInProgress, context, nextProps, oldProps);
			hasForceUpdate = !1;
			oldState = workInProgress.memoizedState;
			context.state = oldState;
			processUpdateQueue(workInProgress, nextProps, context, renderLanes);
			suspendIfUpdateReadFromEntangledAsyncAction();
			var newState = workInProgress.memoizedState;
			contextType !== getDerivedStateFromProps || oldState !== newState || hasForceUpdate || null !== current && null !== current.dependencies && checkIfContextChanged(current.dependencies) ? ("function" === typeof unresolvedOldProps && (applyDerivedStateFromProps(workInProgress, Component, unresolvedOldProps, nextProps), newState = workInProgress.memoizedState), (contextType$jscomp$0 = hasForceUpdate || checkShouldComponentUpdate(workInProgress, Component, contextType$jscomp$0, nextProps, oldState, newState, oldProps) || null !== current && null !== current.dependencies && checkIfContextChanged(current.dependencies)) ? (oldContext || "function" !== typeof context.UNSAFE_componentWillUpdate && "function" !== typeof context.componentWillUpdate || ("function" === typeof context.componentWillUpdate && context.componentWillUpdate(nextProps, newState, oldProps), "function" === typeof context.UNSAFE_componentWillUpdate && context.UNSAFE_componentWillUpdate(nextProps, newState, oldProps)), "function" === typeof context.componentDidUpdate && (workInProgress.flags |= 4), "function" === typeof context.getSnapshotBeforeUpdate && (workInProgress.flags |= 1024)) : ("function" !== typeof context.componentDidUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress.flags |= 4), "function" !== typeof context.getSnapshotBeforeUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress.flags |= 1024), workInProgress.memoizedProps = nextProps, workInProgress.memoizedState = newState), context.props = nextProps, context.state = newState, context.context = oldProps, nextProps = contextType$jscomp$0) : ("function" !== typeof context.componentDidUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress.flags |= 4), "function" !== typeof context.getSnapshotBeforeUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress.flags |= 1024), nextProps = !1);
		}
		context = nextProps;
		markRef(current, workInProgress);
		nextProps = 0 !== (workInProgress.flags & 128);
		context || nextProps ? (context = workInProgress.stateNode, Component = nextProps && "function" !== typeof Component.getDerivedStateFromError ? null : context.render(), workInProgress.flags |= 1, null !== current && nextProps ? (workInProgress.child = reconcileChildFibers(workInProgress, current.child, null, renderLanes), workInProgress.child = reconcileChildFibers(workInProgress, null, Component, renderLanes)) : reconcileChildren(current, workInProgress, Component, renderLanes), workInProgress.memoizedState = context.state, current = workInProgress.child) : current = bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
		return current;
	}
	function mountHostRootWithoutHydrating(current, workInProgress, nextChildren, renderLanes) {
		resetHydrationState();
		workInProgress.flags |= 256;
		reconcileChildren(current, workInProgress, nextChildren, renderLanes);
		return workInProgress.child;
	}
	var SUSPENDED_MARKER = {
		dehydrated: null,
		treeContext: null,
		retryLane: 0,
		hydrationErrors: null
	};
	function mountSuspenseOffscreenState(renderLanes) {
		return {
			baseLanes: renderLanes,
			cachePool: getSuspendedCache()
		};
	}
	function getRemainingWorkInPrimaryTree(current, primaryTreeDidDefer, renderLanes) {
		current = null !== current ? current.childLanes & ~renderLanes : 0;
		primaryTreeDidDefer && (current |= workInProgressDeferredLane);
		return current;
	}
	function updateSuspenseComponent(current, workInProgress, renderLanes) {
		var nextProps = workInProgress.pendingProps, showFallback = !1, didSuspend = 0 !== (workInProgress.flags & 128), JSCompiler_temp;
		(JSCompiler_temp = didSuspend) || (JSCompiler_temp = null !== current && null === current.memoizedState ? !1 : 0 !== (suspenseStackCursor.current & 2));
		JSCompiler_temp && (showFallback = !0, workInProgress.flags &= -129);
		JSCompiler_temp = 0 !== (workInProgress.flags & 32);
		workInProgress.flags &= -33;
		if (null === current) {
			if (isHydrating) {
				showFallback ? pushPrimaryTreeSuspenseHandler(workInProgress) : reuseSuspenseHandlerOnStack();
				(current = nextHydratableInstance) ? (current = canHydrateHydrationBoundary(current, rootOrSingletonContext), current = null !== current && "&" !== current.data ? current : null, null !== current && (workInProgress.memoizedState = {
					dehydrated: current,
					treeContext: null !== treeContextProvider ? {
						id: treeContextId,
						overflow: treeContextOverflow
					} : null,
					retryLane: 536870912,
					hydrationErrors: null
				}, renderLanes = createFiberFromDehydratedFragment(current), renderLanes.return = workInProgress, workInProgress.child = renderLanes, hydrationParentFiber = workInProgress, nextHydratableInstance = null)) : current = null;
				if (null === current) throw throwOnHydrationMismatch(workInProgress);
				isSuspenseInstanceFallback(current) ? workInProgress.lanes = 32 : workInProgress.lanes = 536870912;
				return null;
			}
			didSuspend = nextProps.children;
			nextProps = nextProps.fallback;
			if (showFallback) return reuseSuspenseHandlerOnStack(), showFallback = workInProgress.mode, didSuspend = mountWorkInProgressOffscreenFiber({
				mode: "hidden",
				children: didSuspend
			}, showFallback), nextProps = createFiberFromFragment(nextProps, showFallback, renderLanes, null), didSuspend.return = workInProgress, nextProps.return = workInProgress, didSuspend.sibling = nextProps, workInProgress.child = didSuspend, nextProps = workInProgress.child, nextProps.memoizedState = mountSuspenseOffscreenState(renderLanes), nextProps.childLanes = getRemainingWorkInPrimaryTree(current, JSCompiler_temp, renderLanes), workInProgress.memoizedState = SUSPENDED_MARKER, bailoutOffscreenComponent(null, nextProps);
			pushPrimaryTreeSuspenseHandler(workInProgress);
			return mountSuspensePrimaryChildren(workInProgress, didSuspend);
		}
		var prevState = current.memoizedState;
		if (null !== prevState) {
			var dehydrated$96 = prevState.dehydrated;
			if (null !== dehydrated$96) return updateDehydratedSuspenseComponent(current, workInProgress, didSuspend, JSCompiler_temp, nextProps, dehydrated$96, prevState, renderLanes);
		}
		if (showFallback) return reuseSuspenseHandlerOnStack(), showFallback = nextProps.fallback, didSuspend = workInProgress.mode, prevState = current.child, dehydrated$96 = prevState.sibling, nextProps = createWorkInProgress(prevState, {
			mode: "hidden",
			children: nextProps.children
		}), nextProps.subtreeFlags = prevState.subtreeFlags & 0x47f00000, null !== dehydrated$96 ? showFallback = createWorkInProgress(dehydrated$96, showFallback) : (showFallback = createFiberFromFragment(showFallback, didSuspend, renderLanes, null), showFallback.flags |= 2), showFallback.return = workInProgress, nextProps.return = workInProgress, nextProps.sibling = showFallback, workInProgress.child = nextProps, bailoutOffscreenComponent(null, nextProps), nextProps = workInProgress.child, showFallback = current.child.memoizedState, null === showFallback ? showFallback = mountSuspenseOffscreenState(renderLanes) : (didSuspend = showFallback.cachePool, null !== didSuspend ? (prevState = CacheContext._currentValue, didSuspend = didSuspend.parent !== prevState ? {
			parent: prevState,
			pool: prevState
		} : didSuspend) : didSuspend = getSuspendedCache(), showFallback = {
			baseLanes: showFallback.baseLanes | renderLanes,
			cachePool: didSuspend
		}), nextProps.memoizedState = showFallback, nextProps.childLanes = getRemainingWorkInPrimaryTree(current, JSCompiler_temp, renderLanes), workInProgress.memoizedState = SUSPENDED_MARKER, bailoutOffscreenComponent(current.child, nextProps);
		pushPrimaryTreeSuspenseHandler(workInProgress);
		renderLanes = current.child;
		current = renderLanes.sibling;
		renderLanes = createWorkInProgress(renderLanes, {
			mode: "visible",
			children: nextProps.children
		});
		renderLanes.return = workInProgress;
		renderLanes.sibling = null;
		null !== current && (JSCompiler_temp = workInProgress.deletions, null === JSCompiler_temp ? (workInProgress.deletions = [current], workInProgress.flags |= 16) : JSCompiler_temp.push(current));
		workInProgress.child = renderLanes;
		workInProgress.memoizedState = null;
		return renderLanes;
	}
	function mountSuspensePrimaryChildren(workInProgress, primaryChildren) {
		primaryChildren = mountWorkInProgressOffscreenFiber({
			mode: "visible",
			children: primaryChildren
		}, workInProgress.mode);
		primaryChildren.return = workInProgress;
		return workInProgress.child = primaryChildren;
	}
	function mountWorkInProgressOffscreenFiber(offscreenProps, mode) {
		offscreenProps = createFiberImplClass(22, offscreenProps, null, mode);
		offscreenProps.lanes = 0;
		return offscreenProps;
	}
	function retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes) {
		reconcileChildFibers(workInProgress, current.child, null, renderLanes);
		current = mountSuspensePrimaryChildren(workInProgress, workInProgress.pendingProps.children);
		current.flags |= 2;
		workInProgress.memoizedState = null;
		return current;
	}
	function updateDehydratedSuspenseComponent(current, workInProgress, didSuspend, didPrimaryChildrenDefer, nextProps, suspenseInstance, suspenseState, renderLanes) {
		if (didSuspend) {
			if (workInProgress.flags & 256) return pushPrimaryTreeSuspenseHandler(workInProgress), workInProgress.flags &= -257, retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes);
			if (null !== workInProgress.memoizedState) return reuseSuspenseHandlerOnStack(), workInProgress.child = current.child, workInProgress.flags |= 128, null;
			reuseSuspenseHandlerOnStack();
			suspenseInstance = nextProps.fallback;
			suspenseState = workInProgress.mode;
			nextProps = mountWorkInProgressOffscreenFiber({
				mode: "visible",
				children: nextProps.children
			}, suspenseState);
			suspenseInstance = createFiberFromFragment(suspenseInstance, suspenseState, renderLanes, null);
			suspenseInstance.flags |= 2;
			nextProps.return = workInProgress;
			suspenseInstance.return = workInProgress;
			nextProps.sibling = suspenseInstance;
			workInProgress.child = nextProps;
			reconcileChildFibers(workInProgress, current.child, null, renderLanes);
			nextProps = workInProgress.child;
			nextProps.memoizedState = mountSuspenseOffscreenState(renderLanes);
			nextProps.childLanes = getRemainingWorkInPrimaryTree(current, didPrimaryChildrenDefer, renderLanes);
			workInProgress.memoizedState = SUSPENDED_MARKER;
			return bailoutOffscreenComponent(null, nextProps);
		}
		pushPrimaryTreeSuspenseHandler(workInProgress);
		if (isSuspenseInstanceFallback(suspenseInstance)) {
			didPrimaryChildrenDefer = suspenseInstance.nextSibling && suspenseInstance.nextSibling.dataset;
			if (didPrimaryChildrenDefer) var digest = didPrimaryChildrenDefer.dgst;
			didPrimaryChildrenDefer = digest;
			"" !== didPrimaryChildrenDefer && (nextProps = Error(formatProdErrorMessage(419)), nextProps.stack = "", nextProps.digest = didPrimaryChildrenDefer, queueHydrationError({
				value: nextProps,
				source: null,
				stack: null
			}));
			return retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes);
		}
		didReceiveUpdate || propagateParentContextChanges(current, workInProgress, renderLanes, !1);
		didPrimaryChildrenDefer = 0 !== (renderLanes & current.childLanes);
		if (didReceiveUpdate || didPrimaryChildrenDefer) {
			if (null !== currentTreeHiddenStackCursor.current) return retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes);
			didPrimaryChildrenDefer = workInProgressRoot;
			if (null !== didPrimaryChildrenDefer && (nextProps = getBumpedLaneForHydration(didPrimaryChildrenDefer, renderLanes), 0 !== nextProps && nextProps !== suspenseState.retryLane)) throw suspenseState.retryLane = nextProps, enqueueConcurrentRenderForLane(current, nextProps), scheduleUpdateOnFiber(didPrimaryChildrenDefer, current, nextProps), SelectiveHydrationException;
			isSuspenseInstancePending(suspenseInstance) || renderDidSuspendDelayIfPossible();
			return retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes);
		}
		if (isSuspenseInstancePending(suspenseInstance)) return workInProgress.flags |= 192, workInProgress.child = current.child, null;
		current = suspenseState.treeContext;
		nextHydratableInstance = getNextHydratable(suspenseInstance.nextSibling);
		hydrationParentFiber = workInProgress;
		isHydrating = !0;
		hydrationErrors = null;
		rootOrSingletonContext = !1;
		null !== current && restoreSuspendedTreeContext(workInProgress, current);
		workInProgress = mountSuspensePrimaryChildren(workInProgress, nextProps.children);
		workInProgress.flags |= 0x8001000;
		return workInProgress;
	}
	function scheduleSuspenseWorkOnFiber(fiber, renderLanes, propagationRoot) {
		fiber.lanes |= renderLanes;
		var alternate = fiber.alternate;
		null !== alternate && (alternate.lanes |= renderLanes);
		scheduleContextWorkOnParentPath(fiber.return, renderLanes, propagationRoot);
	}
	function findLastContentRow(firstChild) {
		for (var lastContentRow = null; null !== firstChild;) {
			var currentRow = firstChild.alternate;
			null !== currentRow && null === findFirstSuspended(currentRow) && (lastContentRow = firstChild);
			firstChild = firstChild.sibling;
		}
		return lastContentRow;
	}
	function initSuspenseListRenderState(workInProgress, isBackwards, tail, lastContentRow, tailMode, treeForkCount) {
		var renderState = workInProgress.memoizedState;
		null === renderState ? workInProgress.memoizedState = {
			isBackwards,
			rendering: null,
			renderingStartTime: 0,
			last: lastContentRow,
			tail,
			tailMode,
			treeForkCount
		} : (renderState.isBackwards = isBackwards, renderState.rendering = null, renderState.renderingStartTime = 0, renderState.last = lastContentRow, renderState.tail = tail, renderState.tailMode = tailMode, renderState.treeForkCount = treeForkCount);
	}
	function reverseChildren(fiber) {
		var row = fiber.child;
		for (fiber.child = null; null !== row;) {
			var nextRow = row.sibling;
			row.sibling = fiber.child;
			fiber.child = row;
			row = nextRow;
		}
	}
	function updateSuspenseListComponent(current, workInProgress, renderLanes) {
		var nextProps = workInProgress.pendingProps, revealOrder = nextProps.revealOrder, tailMode = nextProps.tail;
		nextProps = nextProps.children;
		var suspenseContext = suspenseStackCursor.current;
		if (workInProgress.flags & 128) return pushSuspenseListContext(workInProgress, suspenseContext), null;
		var shouldForceFallback = 0 !== (suspenseContext & 2);
		shouldForceFallback ? (suspenseContext = suspenseContext & 1 | 2, workInProgress.flags |= 128) : suspenseContext &= 1;
		pushSuspenseListContext(workInProgress, suspenseContext);
		"backwards" === revealOrder && null !== current ? (reverseChildren(current), reconcileChildren(current, workInProgress, nextProps, renderLanes), reverseChildren(current)) : reconcileChildren(current, workInProgress, nextProps, renderLanes);
		nextProps = isHydrating ? treeForkCount : 0;
		if (!shouldForceFallback && null !== current && 0 !== (current.flags & 128)) a: for (current = workInProgress.child; null !== current;) {
			if (13 === current.tag) null !== current.memoizedState && scheduleSuspenseWorkOnFiber(current, renderLanes, workInProgress);
			else if (19 === current.tag) scheduleSuspenseWorkOnFiber(current, renderLanes, workInProgress);
			else if (null !== current.child) {
				current.child.return = current;
				current = current.child;
				continue;
			}
			if (current === workInProgress) break a;
			for (; null === current.sibling;) {
				if (null === current.return || current.return === workInProgress) break a;
				current = current.return;
			}
			current.sibling.return = current.return;
			current = current.sibling;
		}
		switch (revealOrder) {
			case "backwards":
				renderLanes = findLastContentRow(workInProgress.child);
				null === renderLanes ? (revealOrder = workInProgress.child, workInProgress.child = null) : (revealOrder = renderLanes.sibling, renderLanes.sibling = null, reverseChildren(workInProgress));
				initSuspenseListRenderState(workInProgress, !0, revealOrder, null, tailMode, nextProps);
				break;
			case "unstable_legacy-backwards":
				renderLanes = null;
				revealOrder = workInProgress.child;
				for (workInProgress.child = null; null !== revealOrder;) {
					current = revealOrder.alternate;
					if (null !== current && null === findFirstSuspended(current)) {
						workInProgress.child = revealOrder;
						break;
					}
					current = revealOrder.sibling;
					revealOrder.sibling = renderLanes;
					renderLanes = revealOrder;
					revealOrder = current;
				}
				initSuspenseListRenderState(workInProgress, !0, renderLanes, null, tailMode, nextProps);
				break;
			case "together":
				initSuspenseListRenderState(workInProgress, !1, null, null, void 0, nextProps);
				break;
			case "independent":
				workInProgress.memoizedState = null;
				break;
			default: renderLanes = findLastContentRow(workInProgress.child), null === renderLanes ? (revealOrder = workInProgress.child, workInProgress.child = null) : (revealOrder = renderLanes.sibling, renderLanes.sibling = null), initSuspenseListRenderState(workInProgress, !1, revealOrder, renderLanes, tailMode, nextProps);
		}
		return workInProgress.child;
	}
	function updateContextProvider(current, workInProgress, renderLanes) {
		var newProps = workInProgress.pendingProps;
		pushProvider(workInProgress, workInProgress.type, newProps.value);
		reconcileChildren(current, workInProgress, newProps.children, renderLanes);
		return workInProgress.child;
	}
	function bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes) {
		null !== current && (workInProgress.dependencies = current.dependencies);
		workInProgressRootSkippedLanes |= workInProgress.lanes;
		if (0 === (renderLanes & workInProgress.childLanes)) if (null !== current) {
			if (propagateParentContextChanges(current, workInProgress, renderLanes, !1), 0 === (renderLanes & workInProgress.childLanes)) return null;
		} else return null;
		if (null !== current && workInProgress.child !== current.child) throw Error(formatProdErrorMessage(153));
		if (null !== workInProgress.child) {
			current = workInProgress.child;
			renderLanes = createWorkInProgress(current, current.pendingProps);
			workInProgress.child = renderLanes;
			for (renderLanes.return = workInProgress; null !== current.sibling;) current = current.sibling, renderLanes = renderLanes.sibling = createWorkInProgress(current, current.pendingProps), renderLanes.return = workInProgress;
			renderLanes.sibling = null;
		}
		return workInProgress.child;
	}
	function checkScheduledUpdateOrContext(current, renderLanes) {
		if (0 !== (current.lanes & renderLanes)) return !0;
		current = current.dependencies;
		return null !== current && checkIfContextChanged(current) ? !0 : !1;
	}
	function attemptEarlyBailoutIfNoScheduledUpdate(current, workInProgress, renderLanes) {
		switch (workInProgress.tag) {
			case 3:
				pushHostContainer(workInProgress, workInProgress.stateNode.containerInfo);
				pushProvider(workInProgress, CacheContext, current.memoizedState.cache);
				resetHydrationState();
				break;
			case 27:
			case 5:
				pushHostContext(workInProgress);
				break;
			case 4:
				pushHostContainer(workInProgress, workInProgress.stateNode.containerInfo);
				break;
			case 10:
				pushProvider(workInProgress, workInProgress.type, workInProgress.memoizedProps.value);
				break;
			case 31:
				if (null !== workInProgress.memoizedState) return workInProgress.flags |= 128, pushDehydratedActivitySuspenseHandler(workInProgress), null;
				break;
			case 13:
				var state$108 = workInProgress.memoizedState;
				if (null !== state$108) {
					if (null !== state$108.dehydrated) return pushPrimaryTreeSuspenseHandler(workInProgress), workInProgress.flags |= 128, null;
					state$108 = propagateParentContextChanges(current, workInProgress, renderLanes, !1);
					var primaryChildLanes = workInProgress.child.childLanes;
					if (state$108 || 0 !== (renderLanes & primaryChildLanes)) return updateSuspenseComponent(current, workInProgress, renderLanes);
					pushPrimaryTreeSuspenseHandler(workInProgress);
					current = bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
					return null !== current ? current.sibling : null;
				}
				pushPrimaryTreeSuspenseHandler(workInProgress);
				break;
			case 19:
				if (workInProgress.flags & 128) return updateSuspenseListComponent(current, workInProgress, renderLanes);
				primaryChildLanes = 0 !== (current.flags & 128);
				state$108 = 0 !== (renderLanes & workInProgress.childLanes);
				state$108 || (propagateParentContextChanges(current, workInProgress, renderLanes, !1), state$108 = 0 !== (renderLanes & workInProgress.childLanes));
				if (primaryChildLanes) {
					if (state$108) return updateSuspenseListComponent(current, workInProgress, renderLanes);
					workInProgress.flags |= 128;
				}
				primaryChildLanes = workInProgress.memoizedState;
				null !== primaryChildLanes && (primaryChildLanes.rendering = null, primaryChildLanes.tail = null, primaryChildLanes.lastEffect = null);
				pushSuspenseListContext(workInProgress, suspenseStackCursor.current);
				if (state$108) break;
				else return null;
			case 22: return workInProgress.lanes = 0, updateOffscreenComponent(current, workInProgress, renderLanes, workInProgress.pendingProps);
			case 24: pushProvider(workInProgress, CacheContext, current.memoizedState.cache);
		}
		return bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
	}
	function beginWork(current, workInProgress, renderLanes) {
		if (null !== current) if (current.memoizedProps !== workInProgress.pendingProps) didReceiveUpdate = !0;
		else {
			if (!checkScheduledUpdateOrContext(current, renderLanes) && 0 === (workInProgress.flags & 128)) return didReceiveUpdate = !1, attemptEarlyBailoutIfNoScheduledUpdate(current, workInProgress, renderLanes);
			didReceiveUpdate = 0 !== (current.flags & 131072) ? !0 : !1;
		}
		else didReceiveUpdate = !1, isHydrating && 0 !== (workInProgress.flags & 1048576) && pushTreeId(workInProgress, treeForkCount, workInProgress.index);
		workInProgress.lanes = 0;
		switch (workInProgress.tag) {
			case 16:
				a: {
					var props = workInProgress.pendingProps;
					current = resolveLazy(workInProgress.elementType);
					workInProgress.type = current;
					if ("function" === typeof current) shouldConstruct(current) ? (props = resolveClassComponentProps(current, props), workInProgress.tag = 1, workInProgress = updateClassComponent(null, workInProgress, current, props, renderLanes)) : (workInProgress.tag = 0, workInProgress = updateFunctionComponent(null, workInProgress, current, props, renderLanes));
					else {
						if (void 0 !== current && null !== current) {
							var $$typeof = current.$$typeof;
							if ($$typeof === REACT_FORWARD_REF_TYPE) {
								workInProgress.tag = 11;
								workInProgress = updateForwardRef(null, workInProgress, current, props, renderLanes);
								break a;
							} else if ($$typeof === REACT_MEMO_TYPE) {
								workInProgress.tag = 14;
								workInProgress = updateMemoComponent(null, workInProgress, current, props, renderLanes);
								break a;
							} else if ($$typeof === REACT_CONTEXT_TYPE) {
								workInProgress.tag = 10;
								workInProgress.type = current;
								workInProgress = updateContextProvider(null, workInProgress, renderLanes);
								break a;
							}
						}
						workInProgress = getComponentNameFromType(current) || current;
						throw Error(formatProdErrorMessage(306, workInProgress, ""));
					}
				}
				return workInProgress;
			case 0: return updateFunctionComponent(current, workInProgress, workInProgress.type, workInProgress.pendingProps, renderLanes);
			case 1: return props = workInProgress.type, $$typeof = resolveClassComponentProps(props, workInProgress.pendingProps), updateClassComponent(current, workInProgress, props, $$typeof, renderLanes);
			case 3:
				a: {
					pushHostContainer(workInProgress, workInProgress.stateNode.containerInfo);
					if (null === current) throw Error(formatProdErrorMessage(387));
					props = workInProgress.pendingProps;
					var prevState = workInProgress.memoizedState;
					$$typeof = prevState.element;
					cloneUpdateQueue(current, workInProgress);
					processUpdateQueue(workInProgress, props, null, renderLanes);
					var nextState = workInProgress.memoizedState;
					props = nextState.cache;
					pushProvider(workInProgress, CacheContext, props);
					props !== prevState.cache && propagateContextChanges(workInProgress, [CacheContext], renderLanes, !0);
					suspendIfUpdateReadFromEntangledAsyncAction();
					props = nextState.element;
					if (prevState.isDehydrated) if (prevState = {
						element: props,
						isDehydrated: !1,
						cache: nextState.cache
					}, workInProgress.updateQueue.baseState = prevState, workInProgress.memoizedState = prevState, workInProgress.flags & 256) {
						workInProgress = mountHostRootWithoutHydrating(current, workInProgress, props, renderLanes);
						break a;
					} else if (props !== $$typeof) {
						$$typeof = createCapturedValueAtFiber(Error(formatProdErrorMessage(424)), workInProgress);
						queueHydrationError($$typeof);
						workInProgress = mountHostRootWithoutHydrating(current, workInProgress, props, renderLanes);
						break a;
					} else {
						current = workInProgress.stateNode.containerInfo;
						switch (current.nodeType) {
							case 9:
								current = current.body;
								break;
							default: current = "HTML" === current.nodeName ? current.ownerDocument.body : current;
						}
						nextHydratableInstance = getNextHydratable(current.firstChild);
						hydrationParentFiber = workInProgress;
						isHydrating = !0;
						hydrationErrors = null;
						rootOrSingletonContext = !0;
						renderLanes = mountChildFibers(workInProgress, null, props, renderLanes);
						for (workInProgress.child = renderLanes; renderLanes;) renderLanes.flags = renderLanes.flags & -3 | 0x8001000, renderLanes = renderLanes.sibling;
					}
					else {
						resetHydrationState();
						if (props === $$typeof) {
							workInProgress = bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
							break a;
						}
						reconcileChildren(current, workInProgress, props, renderLanes);
					}
					workInProgress = workInProgress.child;
				}
				return workInProgress;
			case 26: return markRef(current, workInProgress), null === current ? (renderLanes = getResource(workInProgress.type, null, workInProgress.pendingProps, null)) ? workInProgress.memoizedState = renderLanes : isHydrating || (workInProgress.stateNode = createHoistableInstance(workInProgress.type, workInProgress.pendingProps, rootInstanceStackCursor.current, workInProgress)) : workInProgress.memoizedState = getResource(workInProgress.type, current.memoizedProps, workInProgress.pendingProps, current.memoizedState), null;
			case 27: return pushHostContext(workInProgress), null === current && isHydrating && (props = workInProgress.stateNode = resolveSingletonInstance(workInProgress.type, workInProgress.pendingProps, rootInstanceStackCursor.current), hydrationParentFiber = workInProgress, rootOrSingletonContext = !0, $$typeof = nextHydratableInstance, isSingletonScope(workInProgress.type) ? (previousHydratableOnEnteringScopedSingleton = $$typeof, nextHydratableInstance = getNextHydratable(props.firstChild)) : nextHydratableInstance = $$typeof), reconcileChildren(current, workInProgress, workInProgress.pendingProps.children, renderLanes), markRef(current, workInProgress), null === current && (workInProgress.flags |= 4194304), workInProgress.child;
			case 5:
				if (null === current && isHydrating) {
					if ($$typeof = props = nextHydratableInstance) props = canHydrateInstance(props, workInProgress.type, workInProgress.pendingProps, rootOrSingletonContext), null !== props ? (workInProgress.stateNode = props, hydrationParentFiber = workInProgress, nextHydratableInstance = getNextHydratable(props.firstChild), rootOrSingletonContext = !1, $$typeof = !0) : $$typeof = !1;
					$$typeof || throwOnHydrationMismatch(workInProgress);
				}
				pushHostContext(workInProgress);
				$$typeof = workInProgress.type;
				prevState = workInProgress.pendingProps;
				nextState = null !== current ? current.memoizedProps : null;
				props = prevState.children;
				shouldSetTextContent($$typeof, prevState) ? props = null : null !== nextState && shouldSetTextContent($$typeof, nextState) && (workInProgress.flags |= 32);
				null !== workInProgress.memoizedState && ($$typeof = renderWithHooks(current, workInProgress, TransitionAwareHostComponent, null, null, renderLanes), HostTransitionContext._currentValue = $$typeof);
				markRef(current, workInProgress);
				reconcileChildren(current, workInProgress, props, renderLanes);
				return workInProgress.child;
			case 6:
				if (null === current && isHydrating) {
					if (current = renderLanes = nextHydratableInstance) renderLanes = canHydrateTextInstance(renderLanes, workInProgress.pendingProps, rootOrSingletonContext), null !== renderLanes ? (workInProgress.stateNode = renderLanes, hydrationParentFiber = workInProgress, nextHydratableInstance = null, current = !0) : current = !1;
					current || throwOnHydrationMismatch(workInProgress);
				}
				return null;
			case 13: return updateSuspenseComponent(current, workInProgress, renderLanes);
			case 4: return pushHostContainer(workInProgress, workInProgress.stateNode.containerInfo), props = workInProgress.pendingProps, null === current ? workInProgress.child = reconcileChildFibers(workInProgress, null, props, renderLanes) : reconcileChildren(current, workInProgress, props, renderLanes), workInProgress.child;
			case 11: return updateForwardRef(current, workInProgress, workInProgress.type, workInProgress.pendingProps, renderLanes);
			case 7: return props = workInProgress.pendingProps, markRef(current, workInProgress), reconcileChildren(current, workInProgress, props, renderLanes), workInProgress.child;
			case 8: return reconcileChildren(current, workInProgress, workInProgress.pendingProps.children, renderLanes), workInProgress.child;
			case 12: return reconcileChildren(current, workInProgress, workInProgress.pendingProps.children, renderLanes), workInProgress.child;
			case 10: return updateContextProvider(current, workInProgress, renderLanes);
			case 9: return $$typeof = workInProgress.type._context, props = workInProgress.pendingProps.children, prepareToReadContext(workInProgress), $$typeof = readContext($$typeof), props = props($$typeof), workInProgress.flags |= 1, reconcileChildren(current, workInProgress, props, renderLanes), workInProgress.child;
			case 14: return updateMemoComponent(current, workInProgress, workInProgress.type, workInProgress.pendingProps, renderLanes);
			case 15: return updateSimpleMemoComponent(current, workInProgress, workInProgress.type, workInProgress.pendingProps, renderLanes);
			case 19: return updateSuspenseListComponent(current, workInProgress, renderLanes);
			case 31: return updateActivityComponent(current, workInProgress, renderLanes);
			case 22: return updateOffscreenComponent(current, workInProgress, renderLanes, workInProgress.pendingProps);
			case 24: return prepareToReadContext(workInProgress), props = readContext(CacheContext), null === current ? ($$typeof = peekCacheFromPool(), null === $$typeof && ($$typeof = workInProgressRoot, prevState = createCache(), $$typeof.pooledCache = prevState, prevState.refCount++, null !== prevState && ($$typeof.pooledCacheLanes |= renderLanes), $$typeof = prevState), workInProgress.memoizedState = {
				parent: props,
				cache: $$typeof
			}, initializeUpdateQueue(workInProgress), pushProvider(workInProgress, CacheContext, $$typeof)) : (0 !== (current.lanes & renderLanes) && (cloneUpdateQueue(current, workInProgress), processUpdateQueue(workInProgress, null, null, renderLanes), suspendIfUpdateReadFromEntangledAsyncAction()), $$typeof = current.memoizedState, prevState = workInProgress.memoizedState, $$typeof.parent !== props ? ($$typeof = {
				parent: props,
				cache: props
			}, workInProgress.memoizedState = $$typeof, 0 === workInProgress.lanes && (workInProgress.memoizedState = workInProgress.updateQueue.baseState = $$typeof), pushProvider(workInProgress, CacheContext, props)) : (props = prevState.cache, pushProvider(workInProgress, CacheContext, props), props !== $$typeof.cache && propagateContextChanges(workInProgress, [CacheContext], renderLanes, !0))), reconcileChildren(current, workInProgress, workInProgress.pendingProps.children, renderLanes), workInProgress.child;
			case 30: return null === workInProgress.stateNode && (workInProgress.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}), props = workInProgress.pendingProps, null != props.name && "auto" !== props.name ? workInProgress.flags |= null === current ? 18882560 : 18874368 : isHydrating && pushMaterializedTreeId(workInProgress), null !== current && current.memoizedProps.name !== props.name ? workInProgress.flags |= 4194816 : markRef(current, workInProgress), reconcileChildren(current, workInProgress, props.children, renderLanes), workInProgress.child;
			case 29: throw workInProgress.pendingProps;
		}
		throw Error(formatProdErrorMessage(156, workInProgress.tag));
	}
	function markUpdate(workInProgress) {
		workInProgress.flags |= 4;
	}
	function preloadInstanceAndSuspendIfNeeded(workInProgress, type, oldProps, newProps, renderLanes) {
		var JSCompiler_temp;
		if (JSCompiler_temp = 0 !== (workInProgress.mode & 32)) JSCompiler_temp = null === oldProps ? maySuspendCommit(type, newProps) : maySuspendCommit(type, newProps) && (newProps.src !== oldProps.src || newProps.srcSet !== oldProps.srcSet);
		if (JSCompiler_temp) {
			if (workInProgress.flags |= 16777216, (renderLanes & 335544128) === renderLanes) if (workInProgress.stateNode.complete) workInProgress.flags |= 8192;
			else if (shouldRemainOnPreviousScreen()) workInProgress.flags |= 8192;
			else throw suspendedThenable = noopSuspenseyCommitThenable, SuspenseyCommitException;
		} else workInProgress.flags &= -16777217;
	}
	function preloadResourceAndSuspendIfNeeded(workInProgress, resource) {
		if ("stylesheet" !== resource.type || 0 !== (resource.state.loading & 4)) workInProgress.flags &= -16777217;
		else if (workInProgress.flags |= 16777216, !preloadResource(resource)) if (shouldRemainOnPreviousScreen()) workInProgress.flags |= 8192;
		else throw suspendedThenable = noopSuspenseyCommitThenable, SuspenseyCommitException;
	}
	function scheduleRetryEffect(workInProgress, retryQueue) {
		null !== retryQueue && (workInProgress.flags |= 4);
		workInProgress.flags & 16384 && (retryQueue = 22 !== workInProgress.tag ? claimNextRetryLane() : 536870912, workInProgress.lanes |= retryQueue, workInProgressSuspendedRetryLanes |= retryQueue);
	}
	function cutOffTailIfNeeded(renderState, hasRenderedATailFallback) {
		if (!isHydrating) switch (renderState.tailMode) {
			case "visible": break;
			case "collapsed":
				for (var tailNode = renderState.tail, lastTailNode = null; null !== tailNode;) null !== tailNode.alternate && (lastTailNode = tailNode), tailNode = tailNode.sibling;
				null === lastTailNode ? hasRenderedATailFallback || null === renderState.tail ? renderState.tail = null : renderState.tail.sibling = null : lastTailNode.sibling = null;
				break;
			default:
				hasRenderedATailFallback = renderState.tail;
				for (tailNode = null; null !== hasRenderedATailFallback;) null !== hasRenderedATailFallback.alternate && (tailNode = hasRenderedATailFallback), hasRenderedATailFallback = hasRenderedATailFallback.sibling;
				null === tailNode ? renderState.tail = null : tailNode.sibling = null;
		}
	}
	function bubbleProperties(completedWork) {
		var didBailout = null !== completedWork.alternate && completedWork.alternate.child === completedWork.child, newChildLanes = 0, subtreeFlags = 0;
		if (didBailout) for (var child$113 = completedWork.child; null !== child$113;) newChildLanes |= child$113.lanes | child$113.childLanes, subtreeFlags |= child$113.subtreeFlags & 0x47f00000, subtreeFlags |= child$113.flags & 0x47f00000, child$113.return = completedWork, child$113 = child$113.sibling;
		else for (child$113 = completedWork.child; null !== child$113;) newChildLanes |= child$113.lanes | child$113.childLanes, subtreeFlags |= child$113.subtreeFlags, subtreeFlags |= child$113.flags, child$113.return = completedWork, child$113 = child$113.sibling;
		completedWork.subtreeFlags |= subtreeFlags;
		completedWork.childLanes = newChildLanes;
		return didBailout;
	}
	function completeWork(current, workInProgress, renderLanes) {
		var newProps = workInProgress.pendingProps;
		popTreeContext(workInProgress);
		switch (workInProgress.tag) {
			case 16:
			case 15:
			case 0:
			case 11:
			case 7:
			case 8:
			case 12:
			case 9:
			case 14: return bubbleProperties(workInProgress), null;
			case 1: return bubbleProperties(workInProgress), null;
			case 3:
				renderLanes = workInProgress.stateNode;
				newProps = null;
				null !== current && (newProps = current.memoizedState.cache);
				workInProgress.memoizedState.cache !== newProps && (workInProgress.flags |= 2048);
				popProvider(CacheContext);
				popHostContainer();
				renderLanes.pendingContext && (renderLanes.context = renderLanes.pendingContext, renderLanes.pendingContext = null);
				if (null === current || null === current.child) popHydrationState(workInProgress) ? markUpdate(workInProgress) : null === current || current.memoizedState.isDehydrated && 0 === (workInProgress.flags & 256) || (workInProgress.flags |= 1024, upgradeHydrationErrorsToRecoverable());
				bubbleProperties(workInProgress);
				return null;
			case 26:
				var type = workInProgress.type, nextResource = workInProgress.memoizedState;
				null === current ? (markUpdate(workInProgress), null !== nextResource ? (bubbleProperties(workInProgress), preloadResourceAndSuspendIfNeeded(workInProgress, nextResource)) : (bubbleProperties(workInProgress), preloadInstanceAndSuspendIfNeeded(workInProgress, type, null, newProps, renderLanes))) : nextResource ? nextResource !== current.memoizedState ? (markUpdate(workInProgress), bubbleProperties(workInProgress), preloadResourceAndSuspendIfNeeded(workInProgress, nextResource)) : (bubbleProperties(workInProgress), workInProgress.flags &= -16777217) : (current = current.memoizedProps, current !== newProps && markUpdate(workInProgress), bubbleProperties(workInProgress), preloadInstanceAndSuspendIfNeeded(workInProgress, type, current, newProps, renderLanes));
				return null;
			case 27:
				popHostContext(workInProgress);
				renderLanes = rootInstanceStackCursor.current;
				type = workInProgress.type;
				if (null !== current && null != workInProgress.stateNode) current.memoizedProps !== newProps && markUpdate(workInProgress);
				else {
					if (!newProps) {
						if (null === workInProgress.stateNode) throw Error(formatProdErrorMessage(166));
						bubbleProperties(workInProgress);
						workInProgress.subtreeFlags &= -33554433;
						return null;
					}
					current = contextStackCursor.current;
					popHydrationState(workInProgress) ? prepareToHydrateHostInstance(workInProgress, current) : (current = resolveSingletonInstance(type, newProps, renderLanes), workInProgress.stateNode = current, markUpdate(workInProgress));
				}
				bubbleProperties(workInProgress);
				workInProgress.subtreeFlags &= -33554433;
				return null;
			case 5:
				popHostContext(workInProgress);
				type = workInProgress.type;
				if (null !== current && null != workInProgress.stateNode) current.memoizedProps !== newProps && markUpdate(workInProgress);
				else {
					if (!newProps) {
						if (null === workInProgress.stateNode) throw Error(formatProdErrorMessage(166));
						bubbleProperties(workInProgress);
						workInProgress.subtreeFlags &= -33554433;
						return null;
					}
					nextResource = contextStackCursor.current;
					if (popHydrationState(workInProgress)) prepareToHydrateHostInstance(workInProgress, nextResource);
					else {
						var ownerDocument = getOwnerDocumentFromRootContainer(rootInstanceStackCursor.current);
						switch (nextResource) {
							case 1:
								nextResource = ownerDocument.createElementNS("http://www.w3.org/2000/svg", type);
								break;
							case 2:
								nextResource = ownerDocument.createElementNS("http://www.w3.org/1998/Math/MathML", type);
								break;
							default: switch (type) {
								case "svg":
									nextResource = ownerDocument.createElementNS("http://www.w3.org/2000/svg", type);
									break;
								case "math":
									nextResource = ownerDocument.createElementNS("http://www.w3.org/1998/Math/MathML", type);
									break;
								case "script":
									nextResource = ownerDocument.createElement("div");
									nextResource.innerHTML = "<script><\/script>";
									nextResource = nextResource.removeChild(nextResource.firstChild);
									break;
								case "select":
									nextResource = "string" === typeof newProps.is ? ownerDocument.createElement("select", { is: newProps.is }) : ownerDocument.createElement("select");
									newProps.multiple ? nextResource.multiple = !0 : newProps.size && (nextResource.size = newProps.size);
									break;
								default: nextResource = "string" === typeof newProps.is ? ownerDocument.createElement(type, { is: newProps.is }) : ownerDocument.createElement(type);
							}
						}
						nextResource[internalInstanceKey] = workInProgress;
						nextResource[internalPropsKey] = newProps;
						a: for (ownerDocument = workInProgress.child; null !== ownerDocument;) {
							if (5 === ownerDocument.tag || 6 === ownerDocument.tag) nextResource.appendChild(ownerDocument.stateNode);
							else if (4 !== ownerDocument.tag && 27 !== ownerDocument.tag && null !== ownerDocument.child) {
								ownerDocument.child.return = ownerDocument;
								ownerDocument = ownerDocument.child;
								continue;
							}
							if (ownerDocument === workInProgress) break a;
							for (; null === ownerDocument.sibling;) {
								if (null === ownerDocument.return || ownerDocument.return === workInProgress) break a;
								ownerDocument = ownerDocument.return;
							}
							ownerDocument.sibling.return = ownerDocument.return;
							ownerDocument = ownerDocument.sibling;
						}
						workInProgress.stateNode = nextResource;
						a: switch (setInitialProperties(nextResource, type, newProps), type) {
							case "button":
							case "input":
							case "select":
							case "textarea":
								newProps = !!newProps.autoFocus;
								break a;
							case "img":
								newProps = !0;
								break a;
							default: newProps = !1;
						}
						newProps && markUpdate(workInProgress);
					}
				}
				bubbleProperties(workInProgress);
				workInProgress.subtreeFlags &= -33554433;
				preloadInstanceAndSuspendIfNeeded(workInProgress, workInProgress.type, null === current ? null : current.memoizedProps, workInProgress.pendingProps, renderLanes);
				return null;
			case 6:
				if (current && null != workInProgress.stateNode) current.memoizedProps !== newProps && markUpdate(workInProgress);
				else {
					if ("string" !== typeof newProps && null === workInProgress.stateNode) throw Error(formatProdErrorMessage(166));
					current = rootInstanceStackCursor.current;
					if (popHydrationState(workInProgress)) {
						current = workInProgress.stateNode;
						renderLanes = workInProgress.memoizedProps;
						newProps = null;
						type = hydrationParentFiber;
						if (null !== type) switch (type.tag) {
							case 27:
							case 5: newProps = type.memoizedProps;
						}
						current[internalInstanceKey] = workInProgress;
						current = current.nodeValue === renderLanes || null !== newProps && !0 === newProps.suppressHydrationWarning || checkForUnmatchedText(current.nodeValue, renderLanes) ? !0 : !1;
						current || throwOnHydrationMismatch(workInProgress, !0);
					} else current = getOwnerDocumentFromRootContainer(current).createTextNode(newProps), current[internalInstanceKey] = workInProgress, workInProgress.stateNode = current;
				}
				bubbleProperties(workInProgress);
				return null;
			case 31:
				renderLanes = workInProgress.memoizedState;
				if (null === current || null !== current.memoizedState) {
					newProps = popHydrationState(workInProgress);
					if (null !== renderLanes) {
						if (null === current) {
							if (!newProps) throw Error(formatProdErrorMessage(318));
							current = workInProgress.memoizedState;
							current = null !== current ? current.dehydrated : null;
							if (!current) throw Error(formatProdErrorMessage(557));
							current[internalInstanceKey] = workInProgress;
						} else resetHydrationState(), 0 === (workInProgress.flags & 128) && (workInProgress.memoizedState = null), workInProgress.flags |= 4;
						bubbleProperties(workInProgress);
						current = !1;
					} else renderLanes = upgradeHydrationErrorsToRecoverable(), null !== current && null !== current.memoizedState && (current.memoizedState.hydrationErrors = renderLanes), current = !0;
					if (!current) {
						if (workInProgress.flags & 256) return popSuspenseHandler(workInProgress), workInProgress;
						popSuspenseHandler(workInProgress);
						return null;
					}
					if (0 !== (workInProgress.flags & 128)) throw Error(formatProdErrorMessage(558));
				}
				bubbleProperties(workInProgress);
				return null;
			case 13:
				newProps = workInProgress.memoizedState;
				if (null === current || null !== current.memoizedState && null !== current.memoizedState.dehydrated) {
					type = popHydrationState(workInProgress);
					if (null !== newProps && null !== newProps.dehydrated) {
						if (null === current) {
							if (!type) throw Error(formatProdErrorMessage(318));
							type = workInProgress.memoizedState;
							type = null !== type ? type.dehydrated : null;
							if (!type) throw Error(formatProdErrorMessage(317));
							type[internalInstanceKey] = workInProgress;
						} else resetHydrationState(), 0 === (workInProgress.flags & 128) && (workInProgress.memoizedState = null), workInProgress.flags |= 4;
						bubbleProperties(workInProgress);
						type = !1;
					} else type = upgradeHydrationErrorsToRecoverable(), null !== current && null !== current.memoizedState && (current.memoizedState.hydrationErrors = type), type = !0;
					if (!type) {
						if (workInProgress.flags & 256) return popSuspenseHandler(workInProgress), workInProgress;
						popSuspenseHandler(workInProgress);
						return null;
					}
				}
				popSuspenseHandler(workInProgress);
				if (0 !== (workInProgress.flags & 128)) return workInProgress.lanes = renderLanes, workInProgress;
				renderLanes = null !== newProps;
				current = null !== current && null !== current.memoizedState;
				renderLanes && (newProps = workInProgress.child, type = null, null !== newProps.alternate && null !== newProps.alternate.memoizedState && null !== newProps.alternate.memoizedState.cachePool && (type = newProps.alternate.memoizedState.cachePool.pool), nextResource = null, null !== newProps.memoizedState && null !== newProps.memoizedState.cachePool && (nextResource = newProps.memoizedState.cachePool.pool), nextResource !== type && (newProps.flags |= 2048));
				renderLanes !== current && renderLanes && (workInProgress.child.flags |= 8192);
				scheduleRetryEffect(workInProgress, workInProgress.updateQueue);
				bubbleProperties(workInProgress);
				return null;
			case 4: return popHostContainer(), null === current && listenToAllSupportedEvents(workInProgress.stateNode.containerInfo), workInProgress.flags |= 67108864, bubbleProperties(workInProgress), null;
			case 10: return popProvider(workInProgress.type), bubbleProperties(workInProgress), null;
			case 19:
				popSuspenseListContext(workInProgress);
				newProps = workInProgress.memoizedState;
				if (null === newProps) return bubbleProperties(workInProgress), null;
				type = 0 !== (workInProgress.flags & 128);
				nextResource = newProps.rendering;
				if (null === nextResource) if (type) cutOffTailIfNeeded(newProps, !1);
				else {
					if (0 !== workInProgressRootExitStatus || null !== current && 0 !== (current.flags & 128)) for (current = workInProgress.child; null !== current;) {
						nextResource = findFirstSuspended(current);
						if (null !== nextResource) {
							workInProgress.flags |= 128;
							cutOffTailIfNeeded(newProps, !1);
							current = nextResource.updateQueue;
							workInProgress.updateQueue = current;
							scheduleRetryEffect(workInProgress, current);
							workInProgress.subtreeFlags = 0;
							current = renderLanes;
							for (renderLanes = workInProgress.child; null !== renderLanes;) resetWorkInProgress(renderLanes, current), renderLanes = renderLanes.sibling;
							pushSuspenseListContext(workInProgress, suspenseStackCursor.current & 1 | 2);
							isHydrating && pushTreeFork(workInProgress, newProps.treeForkCount);
							return workInProgress.child;
						}
						current = current.sibling;
					}
					null !== newProps.tail && now() > workInProgressRootRenderTargetTime && (workInProgress.flags |= 128, type = !0, cutOffTailIfNeeded(newProps, !1), workInProgress.lanes = 4194304);
				}
				else {
					if (!type) if (current = findFirstSuspended(nextResource), null !== current) {
						if (workInProgress.flags |= 128, type = !0, current = current.updateQueue, workInProgress.updateQueue = current, scheduleRetryEffect(workInProgress, current), cutOffTailIfNeeded(newProps, !0), null === newProps.tail && "collapsed" !== newProps.tailMode && "visible" !== newProps.tailMode && !nextResource.alternate && !isHydrating) return bubbleProperties(workInProgress), null;
					} else 2 * now() - newProps.renderingStartTime > workInProgressRootRenderTargetTime && 536870912 !== renderLanes && (workInProgress.flags |= 128, type = !0, cutOffTailIfNeeded(newProps, !1), workInProgress.lanes = 4194304);
					newProps.isBackwards ? (nextResource.sibling = workInProgress.child, workInProgress.child = nextResource) : (current = newProps.last, null !== current ? current.sibling = nextResource : workInProgress.child = nextResource, newProps.last = nextResource);
				}
				if (null !== newProps.tail) {
					current = newProps.tail;
					a: {
						for (renderLanes = current; null !== renderLanes;) {
							if (null !== renderLanes.alternate) {
								renderLanes = !1;
								break a;
							}
							renderLanes = renderLanes.sibling;
						}
						renderLanes = !0;
					}
					newProps.rendering = current;
					newProps.tail = current.sibling;
					newProps.renderingStartTime = now();
					current.sibling = null;
					nextResource = suspenseStackCursor.current;
					nextResource = type ? nextResource & 1 | 2 : nextResource & 1;
					"visible" === newProps.tailMode || "collapsed" === newProps.tailMode || !renderLanes || isHydrating ? pushSuspenseListContext(workInProgress, nextResource) : (renderLanes = nextResource, push(suspenseHandlerStackCursor, workInProgress), push(suspenseStackCursor, renderLanes), null === shellBoundary && (shellBoundary = workInProgress));
					isHydrating && pushTreeFork(workInProgress, newProps.treeForkCount);
					return current;
				}
				bubbleProperties(workInProgress);
				return null;
			case 22:
			case 23: return popSuspenseHandler(workInProgress), popHiddenContext(), newProps = null !== workInProgress.memoizedState, null !== current ? null !== current.memoizedState !== newProps && (workInProgress.flags |= 8192) : newProps && (workInProgress.flags |= 8192), newProps ? 0 !== (renderLanes & 536870912) && 0 === (workInProgress.flags & 128) && (bubbleProperties(workInProgress), workInProgress.subtreeFlags & 6 && (workInProgress.flags |= 8192)) : bubbleProperties(workInProgress), renderLanes = workInProgress.updateQueue, null !== renderLanes && scheduleRetryEffect(workInProgress, renderLanes.retryQueue), renderLanes = null, null !== current && null !== current.memoizedState && null !== current.memoizedState.cachePool && (renderLanes = current.memoizedState.cachePool.pool), newProps = null, null !== workInProgress.memoizedState && null !== workInProgress.memoizedState.cachePool && (newProps = workInProgress.memoizedState.cachePool.pool), newProps !== renderLanes && (workInProgress.flags |= 2048), null !== current && pop(resumedCache), null;
			case 24: return renderLanes = null, null !== current && (renderLanes = current.memoizedState.cache), workInProgress.memoizedState.cache !== renderLanes && (workInProgress.flags |= 2048), popProvider(CacheContext), bubbleProperties(workInProgress), null;
			case 25: return null;
			case 30: return workInProgress.flags |= 33554432, bubbleProperties(workInProgress), null;
		}
		throw Error(formatProdErrorMessage(156, workInProgress.tag));
	}
	function unwindWork(current, workInProgress) {
		popTreeContext(workInProgress);
		switch (workInProgress.tag) {
			case 1: return current = workInProgress.flags, current & 65536 ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
			case 3: return popProvider(CacheContext), popHostContainer(), current = workInProgress.flags, 0 !== (current & 65536) && 0 === (current & 128) ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
			case 26:
			case 27:
			case 5: return popHostContext(workInProgress), null;
			case 31:
				if (null !== workInProgress.memoizedState) {
					popSuspenseHandler(workInProgress);
					if (null === workInProgress.alternate) throw Error(formatProdErrorMessage(340));
					resetHydrationState();
				}
				current = workInProgress.flags;
				return current & 65536 ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
			case 13:
				popSuspenseHandler(workInProgress);
				current = workInProgress.memoizedState;
				if (null !== current && null !== current.dehydrated) {
					if (null === workInProgress.alternate) throw Error(formatProdErrorMessage(340));
					resetHydrationState();
				}
				current = workInProgress.flags;
				return current & 65536 ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
			case 19: return popSuspenseListContext(workInProgress), current = workInProgress.flags, current & 65536 ? (workInProgress.flags = current & -65537 | 128, current = workInProgress.memoizedState, null !== current && (current.rendering = null, current.tail = null), workInProgress.flags |= 4, workInProgress) : null;
			case 4: return popHostContainer(), null;
			case 10: return popProvider(workInProgress.type), null;
			case 22:
			case 23: return popSuspenseHandler(workInProgress), popHiddenContext(), null !== current && pop(resumedCache), current = workInProgress.flags, current & 65536 ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
			case 24: return popProvider(CacheContext), null;
			case 25: return null;
			default: return null;
		}
	}
	function unwindInterruptedWork(current, interruptedWork) {
		popTreeContext(interruptedWork);
		switch (interruptedWork.tag) {
			case 3:
				popProvider(CacheContext);
				popHostContainer();
				break;
			case 26:
			case 27:
			case 5:
				popHostContext(interruptedWork);
				break;
			case 4:
				popHostContainer();
				break;
			case 31:
				null !== interruptedWork.memoizedState && popSuspenseHandler(interruptedWork);
				break;
			case 13:
				popSuspenseHandler(interruptedWork);
				break;
			case 19:
				popSuspenseListContext(interruptedWork);
				break;
			case 10:
				popProvider(interruptedWork.type);
				break;
			case 22:
			case 23:
				popSuspenseHandler(interruptedWork);
				popHiddenContext();
				null !== current && pop(resumedCache);
				break;
			case 24: popProvider(CacheContext);
		}
	}
	function commitHookEffectListMount(flags, finishedWork) {
		try {
			var updateQueue = finishedWork.updateQueue, lastEffect = null !== updateQueue ? updateQueue.lastEffect : null;
			if (null !== lastEffect) {
				var firstEffect = lastEffect.next;
				updateQueue = firstEffect;
				do {
					if ((updateQueue.tag & flags) === flags) {
						lastEffect = void 0;
						var create = updateQueue.create, inst = updateQueue.inst;
						lastEffect = create();
						inst.destroy = lastEffect;
					}
					updateQueue = updateQueue.next;
				} while (updateQueue !== firstEffect);
			}
		} catch (error) {
			captureCommitPhaseError(finishedWork, finishedWork.return, error);
		}
	}
	function commitHookEffectListUnmount(flags, finishedWork, nearestMountedAncestor$jscomp$0) {
		try {
			var updateQueue = finishedWork.updateQueue, lastEffect = null !== updateQueue ? updateQueue.lastEffect : null;
			if (null !== lastEffect) {
				var firstEffect = lastEffect.next;
				updateQueue = firstEffect;
				do {
					if ((updateQueue.tag & flags) === flags) {
						var inst = updateQueue.inst, destroy = inst.destroy;
						if (void 0 !== destroy) {
							inst.destroy = void 0;
							lastEffect = finishedWork;
							var nearestMountedAncestor = nearestMountedAncestor$jscomp$0, destroy_ = destroy;
							try {
								destroy_();
							} catch (error) {
								captureCommitPhaseError(lastEffect, nearestMountedAncestor, error);
							}
						}
					}
					updateQueue = updateQueue.next;
				} while (updateQueue !== firstEffect);
			}
		} catch (error) {
			captureCommitPhaseError(finishedWork, finishedWork.return, error);
		}
	}
	function commitClassCallbacks(finishedWork) {
		var updateQueue = finishedWork.updateQueue;
		if (null !== updateQueue) {
			var instance = finishedWork.stateNode;
			try {
				commitCallbacks(updateQueue, instance);
			} catch (error) {
				captureCommitPhaseError(finishedWork, finishedWork.return, error);
			}
		}
	}
	function safelyCallComponentWillUnmount(current, nearestMountedAncestor, instance) {
		instance.props = resolveClassComponentProps(current.type, current.memoizedProps);
		instance.state = current.memoizedState;
		try {
			instance.componentWillUnmount();
		} catch (error) {
			captureCommitPhaseError(current, nearestMountedAncestor, error);
		}
	}
	function safelyAttachRef(current, nearestMountedAncestor) {
		try {
			var ref = current.ref;
			if (null !== ref) {
				switch (current.tag) {
					case 26:
					case 27:
					case 5:
						var instanceToUse = current.stateNode;
						break;
					case 30:
						var instance = current.stateNode, name = getViewTransitionName(current.memoizedProps, instance);
						if (null === instance.ref || instance.ref.name !== name) instance.ref = createViewTransitionInstance(name);
						instanceToUse = instance.ref;
						break;
					case 7:
						if (null === current.stateNode) {
							var fragmentInstance = new FragmentInstance(current);
							traverseVisibleInstancesAndTextInstances(current.child, !1, addFragmentHandleToFiber, fragmentInstance, void 0, void 0);
							current.stateNode = fragmentInstance;
						}
						instanceToUse = current.stateNode;
						break;
					default: instanceToUse = current.stateNode;
				}
				"function" === typeof ref ? current.refCleanup = ref(instanceToUse) : ref.current = instanceToUse;
			}
		} catch (error) {
			captureCommitPhaseError(current, nearestMountedAncestor, error);
		}
	}
	function safelyDetachRef(current, nearestMountedAncestor) {
		var ref = current.ref, refCleanup = current.refCleanup;
		if (null !== ref) if ("function" === typeof refCleanup) try {
			refCleanup();
		} catch (error) {
			captureCommitPhaseError(current, nearestMountedAncestor, error);
		} finally {
			current.refCleanup = null, current = current.alternate, null != current && (current.refCleanup = null);
		}
		else if ("function" === typeof ref) try {
			ref(null);
		} catch (error$148) {
			captureCommitPhaseError(current, nearestMountedAncestor, error$148);
		}
		else ref.current = null;
	}
	function commitNewChildToFragmentInstances(fiber, parentFragmentInstances) {
		if ((5 === fiber.tag || 27 === fiber.tag || 6 === fiber.tag) && null === fiber.alternate && null !== parentFragmentInstances) for (var i = 0; i < parentFragmentInstances.length; i++) commitNewChildToFragmentInstance(fiber.stateNode, parentFragmentInstances[i]);
	}
	function commitFragmentInstanceInsertionEffects(fiber) {
		for (var parent = fiber.return; null !== parent;) {
			isFragmentInstanceParent(parent) && commitNewChildToFragmentInstance(fiber.stateNode, parent.stateNode);
			if (isFragmentInstanceHostBoundary(parent)) break;
			parent = parent.return;
		}
	}
	function commitFragmentInstanceDeletionEffects(fiber) {
		for (var parent = fiber.return; null !== parent;) {
			isFragmentInstanceParent(parent) && deleteChildFromFragmentInstance(fiber.stateNode, parent.stateNode);
			if (isFragmentInstanceHostBoundary(parent)) break;
			parent = parent.return;
		}
	}
	function isFragmentInstanceHostBoundary(fiber) {
		return 5 === fiber.tag || 3 === fiber.tag || 27 === fiber.tag;
	}
	function isFragmentInstanceParent(fiber) {
		return fiber && 7 === fiber.tag && null !== fiber.stateNode;
	}
	function commitHostMount(finishedWork) {
		var type = finishedWork.type, props = finishedWork.memoizedProps, instance = finishedWork.stateNode;
		try {
			a: switch (type) {
				case "button":
				case "input":
				case "select":
				case "textarea":
					props.autoFocus && instance.focus();
					break a;
				case "img": props.src ? instance.src = props.src : props.srcSet && (instance.srcset = props.srcSet);
			}
		} catch (error) {
			captureCommitPhaseError(finishedWork, finishedWork.return, error);
		}
	}
	function commitHostUpdate(finishedWork, newProps, oldProps) {
		try {
			var domElement = finishedWork.stateNode;
			updateProperties(domElement, finishedWork.type, oldProps, newProps);
			domElement[internalPropsKey] = newProps;
		} catch (error) {
			captureCommitPhaseError(finishedWork, finishedWork.return, error);
		}
	}
	function isHostParent(fiber) {
		return 5 === fiber.tag || 3 === fiber.tag || 26 === fiber.tag || 27 === fiber.tag && isSingletonScope(fiber.type) || 4 === fiber.tag;
	}
	function getHostSibling(fiber) {
		a: for (;;) {
			for (; null === fiber.sibling;) {
				if (null === fiber.return || isHostParent(fiber.return)) return null;
				fiber = fiber.return;
			}
			fiber.sibling.return = fiber.return;
			for (fiber = fiber.sibling; 5 !== fiber.tag && 6 !== fiber.tag && 18 !== fiber.tag;) {
				if (27 === fiber.tag && isSingletonScope(fiber.type)) continue a;
				if (fiber.flags & 2) continue a;
				if (null === fiber.child || 4 === fiber.tag) continue a;
				else fiber.child.return = fiber, fiber = fiber.child;
			}
			if (!(fiber.flags & 2)) return fiber.stateNode;
		}
	}
	function insertOrAppendPlacementNodeIntoContainer(node, before, parent, parentFragmentInstances) {
		var tag = node.tag;
		if (5 === tag || 6 === tag) tag = node.stateNode, before ? (9 === parent.nodeType ? parent.body : "HTML" === parent.nodeName ? parent.ownerDocument.body : parent).insertBefore(tag, before) : (before = 9 === parent.nodeType ? parent.body : "HTML" === parent.nodeName ? parent.ownerDocument.body : parent, before.appendChild(tag), parent = parent._reactRootContainer, null !== parent && void 0 !== parent || null !== before.onclick || (before.onclick = noop$1)), commitNewChildToFragmentInstances(node, parentFragmentInstances), viewTransitionMutationContext = !0;
		else if (4 !== tag && (27 === tag && (commitNewChildToFragmentInstances(node, parentFragmentInstances), parentFragmentInstances = null, isSingletonScope(node.type) && (parent = node.stateNode, before = null)), node = node.child, null !== node)) for (insertOrAppendPlacementNodeIntoContainer(node, before, parent, parentFragmentInstances), node = node.sibling; null !== node;) insertOrAppendPlacementNodeIntoContainer(node, before, parent, parentFragmentInstances), node = node.sibling;
	}
	function insertOrAppendPlacementNode(node, before, parent, parentFragmentInstances) {
		var tag = node.tag;
		if (5 === tag || 6 === tag) tag = node.stateNode, before ? parent.insertBefore(tag, before) : parent.appendChild(tag), commitNewChildToFragmentInstances(node, parentFragmentInstances), viewTransitionMutationContext = !0;
		else if (4 !== tag && (27 === tag && (commitNewChildToFragmentInstances(node, parentFragmentInstances), parentFragmentInstances = null, isSingletonScope(node.type) && (parent = node.stateNode)), node = node.child, null !== node)) for (insertOrAppendPlacementNode(node, before, parent, parentFragmentInstances), node = node.sibling; null !== node;) insertOrAppendPlacementNode(node, before, parent, parentFragmentInstances), node = node.sibling;
	}
	function commitHostSingletonAcquisition(finishedWork) {
		var singleton = finishedWork.stateNode, props = finishedWork.memoizedProps;
		try {
			for (var type = finishedWork.type, attributes = singleton.attributes; attributes.length;) singleton.removeAttributeNode(attributes[0]);
			setInitialProperties(singleton, type, props);
			singleton[internalInstanceKey] = finishedWork;
			singleton[internalPropsKey] = props;
		} catch (error) {
			captureCommitPhaseError(finishedWork, finishedWork.return, error);
		}
	}
	var shouldStartViewTransition = !1, appearingViewTransitions = null;
	function trackEnterViewTransitions(placement) {
		if (30 === placement.tag || 0 !== (placement.subtreeFlags & 33554432)) shouldStartViewTransition = !0;
	}
	var viewTransitionCancelableChildren = null;
	function pushViewTransitionCancelableScope() {
		var prevChildren = viewTransitionCancelableChildren;
		viewTransitionCancelableChildren = null;
		return prevChildren;
	}
	var viewTransitionHostInstanceIdx = 0;
	function applyViewTransitionToHostInstances(fiber, name, className, collectMeasurements, stopAtNestedViewTransitions) {
		viewTransitionHostInstanceIdx = 0;
		return applyViewTransitionToHostInstancesRecursive(fiber.child, name, className, collectMeasurements, stopAtNestedViewTransitions);
	}
	function applyViewTransitionToHostInstancesRecursive(child, name, className, collectMeasurements, stopAtNestedViewTransitions) {
		for (var inViewport = !1; null !== child;) {
			if (5 === child.tag) {
				var instance = child.stateNode;
				if (null !== collectMeasurements) {
					var measurement = measureInstance(instance);
					collectMeasurements.push(measurement);
					measurement.view && (inViewport = !0);
				} else inViewport || measureInstance(instance).view && (inViewport = !0);
				shouldStartViewTransition = !0;
				applyViewTransitionName(instance, 0 === viewTransitionHostInstanceIdx ? name : name + "_" + viewTransitionHostInstanceIdx, className);
				viewTransitionHostInstanceIdx++;
			} else if (22 !== child.tag || null === child.memoizedState) 30 === child.tag && stopAtNestedViewTransitions || applyViewTransitionToHostInstancesRecursive(child.child, name, className, collectMeasurements, stopAtNestedViewTransitions) && (inViewport = !0);
			child = child.sibling;
		}
		return inViewport;
	}
	function restoreViewTransitionOnHostInstances(child, stopAtNestedViewTransitions) {
		for (; null !== child;) {
			if (5 === child.tag) restoreViewTransitionName(child.stateNode, child.memoizedProps);
			else if (22 !== child.tag || null === child.memoizedState) 30 === child.tag && stopAtNestedViewTransitions || restoreViewTransitionOnHostInstances(child.child, stopAtNestedViewTransitions);
			child = child.sibling;
		}
	}
	function commitAppearingPairViewTransitions(placement) {
		if (0 !== (placement.subtreeFlags & 18874368)) for (placement = placement.child; null !== placement;) {
			if (22 !== placement.tag || null === placement.memoizedState) {
				if (commitAppearingPairViewTransitions(placement), 30 === placement.tag && 0 !== (placement.flags & 18874368) && placement.stateNode.paired) {
					var props = placement.memoizedProps;
					if (null == props.name || "auto" === props.name) throw Error(formatProdErrorMessage(544));
					var name = props.name;
					props = getViewTransitionClassName(props.default, props.share);
					"none" !== props && (applyViewTransitionToHostInstances(placement, name, props, null, !1) || restoreViewTransitionOnHostInstances(placement.child, !1));
				}
			}
			placement = placement.sibling;
		}
	}
	function commitEnterViewTransitions(placement, gesture) {
		if (30 === placement.tag) {
			var state = placement.stateNode, props = placement.memoizedProps, name = getViewTransitionName(props, state), className = getViewTransitionClassName(props.default, state.paired ? props.share : props.enter);
			"none" !== className ? applyViewTransitionToHostInstances(placement, name, className, null, !1) ? (commitAppearingPairViewTransitions(placement), state.paired || gesture || scheduleViewTransitionEvent(placement, props.onEnter)) : restoreViewTransitionOnHostInstances(placement.child, !1) : commitAppearingPairViewTransitions(placement);
		} else if (0 !== (placement.subtreeFlags & 33554432)) for (placement = placement.child; null !== placement;) commitEnterViewTransitions(placement, gesture), placement = placement.sibling;
		else commitAppearingPairViewTransitions(placement);
	}
	function commitDeletedPairViewTransitions(deletion) {
		if (null !== appearingViewTransitions && 0 !== appearingViewTransitions.size) {
			var pairs = appearingViewTransitions;
			if (0 !== (deletion.subtreeFlags & 18874368)) for (deletion = deletion.child; null !== deletion;) {
				if (22 !== deletion.tag || null === deletion.memoizedState) {
					if (30 === deletion.tag && 0 !== (deletion.flags & 18874368)) {
						var props = deletion.memoizedProps, name = props.name;
						if (null != name && "auto" !== name) {
							var pair = pairs.get(name);
							if (void 0 !== pair) {
								var className = getViewTransitionClassName(props.default, props.share);
								"none" !== className && (applyViewTransitionToHostInstances(deletion, name, className, null, !1) ? (className = deletion.stateNode, pair.paired = className, className.paired = pair, scheduleViewTransitionEvent(deletion, props.onShare)) : restoreViewTransitionOnHostInstances(deletion.child, !1));
								pairs.delete(name);
								if (0 === pairs.size) break;
							}
						}
					}
					commitDeletedPairViewTransitions(deletion);
				}
				deletion = deletion.sibling;
			}
		}
	}
	function commitExitViewTransitions(deletion) {
		if (30 === deletion.tag) {
			var props = deletion.memoizedProps, name = getViewTransitionName(props, deletion.stateNode), pair = null !== appearingViewTransitions ? appearingViewTransitions.get(name) : void 0, className = getViewTransitionClassName(props.default, void 0 !== pair ? props.share : props.exit);
			"none" !== className && (applyViewTransitionToHostInstances(deletion, name, className, null, !1) ? void 0 !== pair ? (className = deletion.stateNode, pair.paired = className, className.paired = pair, appearingViewTransitions.delete(name), scheduleViewTransitionEvent(deletion, props.onShare)) : scheduleViewTransitionEvent(deletion, props.onExit) : restoreViewTransitionOnHostInstances(deletion.child, !1));
			null !== appearingViewTransitions && commitDeletedPairViewTransitions(deletion);
		} else if (0 !== (deletion.subtreeFlags & 33554432)) for (deletion = deletion.child; null !== deletion;) commitExitViewTransitions(deletion), deletion = deletion.sibling;
		else null !== appearingViewTransitions && commitDeletedPairViewTransitions(deletion);
	}
	function commitNestedViewTransitions(changedParent) {
		for (changedParent = changedParent.child; null !== changedParent;) {
			if (30 === changedParent.tag) {
				var props = changedParent.memoizedProps, name = getViewTransitionName(props, changedParent.stateNode);
				props = getViewTransitionClassName(props.default, props.update);
				changedParent.flags &= -5;
				"none" !== props && applyViewTransitionToHostInstances(changedParent, name, props, changedParent.memoizedState = [], !1);
			} else 0 !== (changedParent.subtreeFlags & 33554432) && commitNestedViewTransitions(changedParent);
			changedParent = changedParent.sibling;
		}
	}
	function restorePairedViewTransitions(parent) {
		if (0 !== (parent.subtreeFlags & 18874368)) for (parent = parent.child; null !== parent;) {
			if (22 !== parent.tag || null === parent.memoizedState) {
				if (30 === parent.tag && 0 !== (parent.flags & 18874368)) {
					var instance = parent.stateNode;
					null !== instance.paired && (instance.paired = null, restoreViewTransitionOnHostInstances(parent.child, !1));
				}
				restorePairedViewTransitions(parent);
			}
			parent = parent.sibling;
		}
	}
	function restoreEnterOrExitViewTransitions(fiber) {
		if (30 === fiber.tag) fiber.stateNode.paired = null, restoreViewTransitionOnHostInstances(fiber.child, !1), restorePairedViewTransitions(fiber);
		else if (0 !== (fiber.subtreeFlags & 33554432)) for (fiber = fiber.child; null !== fiber;) restoreEnterOrExitViewTransitions(fiber), fiber = fiber.sibling;
		else restorePairedViewTransitions(fiber);
	}
	function restoreNestedViewTransitions(changedParent) {
		for (changedParent = changedParent.child; null !== changedParent;) 30 === changedParent.tag ? restoreViewTransitionOnHostInstances(changedParent.child, !1) : 0 !== (changedParent.subtreeFlags & 33554432) && restoreNestedViewTransitions(changedParent), changedParent = changedParent.sibling;
	}
	function measureViewTransitionHostInstancesRecursive(parentViewTransition, child, newName, oldName, className, previousMeasurements, stopAtNestedViewTransitions) {
		for (var inViewport = !1; null !== child;) {
			if (5 === child.tag) {
				var instance = child.stateNode;
				if (null !== previousMeasurements && viewTransitionHostInstanceIdx < previousMeasurements.length) {
					var previousMeasurement = previousMeasurements[viewTransitionHostInstanceIdx], nextMeasurement = measureInstance(instance);
					if (previousMeasurement.view || nextMeasurement.view) inViewport = !0;
					var JSCompiler_temp;
					if (JSCompiler_temp = 0 === (parentViewTransition.flags & 4)) if (nextMeasurement.clip) JSCompiler_temp = !0;
					else {
						JSCompiler_temp = previousMeasurement.rect;
						var newRect = nextMeasurement.rect;
						JSCompiler_temp = JSCompiler_temp.y !== newRect.y || JSCompiler_temp.x !== newRect.x || JSCompiler_temp.height !== newRect.height || JSCompiler_temp.width !== newRect.width;
					}
					JSCompiler_temp && (parentViewTransition.flags |= 4);
					nextMeasurement.abs ? nextMeasurement = !previousMeasurement.abs : (previousMeasurement = previousMeasurement.rect, nextMeasurement = nextMeasurement.rect, nextMeasurement = previousMeasurement.height !== nextMeasurement.height || previousMeasurement.width !== nextMeasurement.width);
					nextMeasurement && (parentViewTransition.flags |= 32);
				} else parentViewTransition.flags |= 32;
				0 !== (parentViewTransition.flags & 4) && applyViewTransitionName(instance, 0 === viewTransitionHostInstanceIdx ? newName : newName + "_" + viewTransitionHostInstanceIdx, className);
				inViewport && 0 !== (parentViewTransition.flags & 4) || (null === viewTransitionCancelableChildren && (viewTransitionCancelableChildren = []), viewTransitionCancelableChildren.push(instance, 0 === viewTransitionHostInstanceIdx ? oldName : oldName + "_" + viewTransitionHostInstanceIdx, child.memoizedProps));
				viewTransitionHostInstanceIdx++;
			} else if (22 !== child.tag || null === child.memoizedState) 30 === child.tag && stopAtNestedViewTransitions ? parentViewTransition.flags |= child.flags & 32 : measureViewTransitionHostInstancesRecursive(parentViewTransition, child.child, newName, oldName, className, previousMeasurements, stopAtNestedViewTransitions) && (inViewport = !0);
			child = child.sibling;
		}
		return inViewport;
	}
	function measureNestedViewTransitions(changedParent, gesture) {
		for (changedParent = changedParent.child; null !== changedParent;) {
			if (30 === changedParent.tag) {
				var props = changedParent.memoizedProps, state = changedParent.stateNode, name = getViewTransitionName(props, state), className = getViewTransitionClassName(props.default, props.update);
				if (gesture) {
					state = state.clones;
					var previousMeasurements = null === state ? null : state.map(measureClonedInstance);
				} else previousMeasurements = changedParent.memoizedState, changedParent.memoizedState = null;
				state = changedParent;
				var child = changedParent.child;
				viewTransitionHostInstanceIdx = 0;
				name = measureViewTransitionHostInstancesRecursive(state, child, name, name, className, previousMeasurements, !1);
				0 !== (changedParent.flags & 4) && name && (gesture || scheduleViewTransitionEvent(changedParent, props.onUpdate));
			} else 0 !== (changedParent.subtreeFlags & 33554432) && measureNestedViewTransitions(changedParent, gesture);
			changedParent = changedParent.sibling;
		}
	}
	var offscreenSubtreeIsHidden = !1, offscreenSubtreeWasHidden = !1, offscreenDirectParentIsHidden = !1, needsFormReset = !1, PossiblyWeakSet = "function" === typeof WeakSet ? WeakSet : Set, nextEffect = null, viewTransitionContextChanged = !1, inUpdateViewTransition = !1, rootViewTransitionAffected = !1, rootViewTransitionNameCanceled = !1;
	function commitBeforeMutationEffects(root, firstChild, committedLanes) {
		root = root.containerInfo;
		eventsEnabled = _enabled;
		root = getActiveElementDeep(root);
		if (hasSelectionCapabilities(root)) {
			if ("selectionStart" in root) var JSCompiler_temp = {
				start: root.selectionStart,
				end: root.selectionEnd
			};
			else a: {
				JSCompiler_temp = (JSCompiler_temp = root.ownerDocument) && JSCompiler_temp.defaultView || window;
				var selection = JSCompiler_temp.getSelection && JSCompiler_temp.getSelection();
				if (selection && 0 !== selection.rangeCount) {
					JSCompiler_temp = selection.anchorNode;
					var anchorOffset = selection.anchorOffset, focusNode = selection.focusNode;
					selection = selection.focusOffset;
					try {
						JSCompiler_temp.nodeType, focusNode.nodeType;
					} catch (e$21) {
						JSCompiler_temp = null;
						break a;
					}
					var length = 0, start = -1, end = -1, indexWithinAnchor = 0, indexWithinFocus = 0, node = root, parentNode = null;
					b: for (;;) {
						for (var next;;) {
							node !== JSCompiler_temp || 0 !== anchorOffset && 3 !== node.nodeType || (start = length + anchorOffset);
							node !== focusNode || 0 !== selection && 3 !== node.nodeType || (end = length + selection);
							3 === node.nodeType && (length += node.nodeValue.length);
							if (null === (next = node.firstChild)) break;
							parentNode = node;
							node = next;
						}
						for (;;) {
							if (node === root) break b;
							parentNode === JSCompiler_temp && ++indexWithinAnchor === anchorOffset && (start = length);
							parentNode === focusNode && ++indexWithinFocus === selection && (end = length);
							if (null !== (next = node.nextSibling)) break;
							node = parentNode;
							parentNode = node.parentNode;
						}
						node = next;
					}
					JSCompiler_temp = -1 === start || -1 === end ? null : {
						start,
						end
					};
				} else JSCompiler_temp = null;
			}
			JSCompiler_temp = JSCompiler_temp || {
				start: 0,
				end: 0
			};
		} else JSCompiler_temp = null;
		selectionInformation = {
			focusedElem: root,
			selectionRange: JSCompiler_temp
		};
		_enabled = !1;
		committedLanes = (committedLanes & 335544064) === committedLanes;
		nextEffect = firstChild;
		for (firstChild = committedLanes ? 9270 : 1024; null !== nextEffect;) {
			root = nextEffect;
			if (committedLanes && (JSCompiler_temp = root.deletions, null !== JSCompiler_temp)) for (anchorOffset = 0; anchorOffset < JSCompiler_temp.length; anchorOffset++) committedLanes && commitExitViewTransitions(JSCompiler_temp[anchorOffset]);
			if (null === root.alternate && 0 !== (root.flags & 2)) committedLanes && trackEnterViewTransitions(root), commitBeforeMutationEffects_complete(committedLanes);
			else {
				if (22 === root.tag) {
					if (JSCompiler_temp = root.alternate, null !== root.memoizedState) {
						null !== JSCompiler_temp && null === JSCompiler_temp.memoizedState && committedLanes && commitExitViewTransitions(JSCompiler_temp);
						commitBeforeMutationEffects_complete(committedLanes);
						continue;
					} else if (null !== JSCompiler_temp && null !== JSCompiler_temp.memoizedState) {
						committedLanes && trackEnterViewTransitions(root);
						commitBeforeMutationEffects_complete(committedLanes);
						continue;
					}
				}
				JSCompiler_temp = root.child;
				0 !== (root.subtreeFlags & firstChild) && null !== JSCompiler_temp ? (JSCompiler_temp.return = root, nextEffect = JSCompiler_temp) : (committedLanes && commitNestedViewTransitions(root), commitBeforeMutationEffects_complete(committedLanes));
			}
		}
		appearingViewTransitions = null;
	}
	function commitBeforeMutationEffects_complete(isViewTransitionEligible$jscomp$0) {
		for (; null !== nextEffect;) {
			var fiber = nextEffect, isViewTransitionEligible = isViewTransitionEligible$jscomp$0, current = fiber.alternate, flags = fiber.flags;
			switch (fiber.tag) {
				case 0:
				case 11:
				case 15: break;
				case 1:
					if (0 !== (flags & 1024) && null !== current) {
						isViewTransitionEligible = void 0;
						flags = current.memoizedProps;
						current = current.memoizedState;
						var instance = fiber.stateNode;
						try {
							var resolvedPrevProps = resolveClassComponentProps(fiber.type, flags);
							isViewTransitionEligible = instance.getSnapshotBeforeUpdate(resolvedPrevProps, current);
							instance.__reactInternalSnapshotBeforeUpdate = isViewTransitionEligible;
						} catch (error) {
							captureCommitPhaseError(fiber, fiber.return, error);
						}
					}
					break;
				case 3:
					if (0 !== (flags & 1024)) {
						if (current = fiber.stateNode.containerInfo, isViewTransitionEligible = current.nodeType, 9 === isViewTransitionEligible) clearContainerSparingly(current);
						else if (1 === isViewTransitionEligible) switch (current.nodeName) {
							case "HEAD":
							case "HTML":
							case "BODY":
								clearContainerSparingly(current);
								break;
							default: current.textContent = "";
						}
					}
					break;
				case 5:
				case 26:
				case 27:
				case 6:
				case 4:
				case 17: break;
				case 30:
					isViewTransitionEligible && null !== current && (isViewTransitionEligible = getViewTransitionName(current.memoizedProps, current.stateNode), flags = fiber.memoizedProps, flags = getViewTransitionClassName(flags.default, flags.update), "none" !== flags && applyViewTransitionToHostInstances(current, isViewTransitionEligible, flags, current.memoizedState = [], !0));
					break;
				default: if (0 !== (flags & 1024)) throw Error(formatProdErrorMessage(163));
			}
			current = fiber.sibling;
			if (null !== current) {
				current.return = fiber.return;
				nextEffect = current;
				break;
			}
			nextEffect = fiber.return;
		}
	}
	function commitLayoutEffectOnFiber(finishedRoot, current, finishedWork) {
		var flags = finishedWork.flags;
		switch (finishedWork.tag) {
			case 0:
			case 11:
			case 15:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				flags & 4 && commitHookEffectListMount(5, finishedWork);
				break;
			case 1:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				if (flags & 4) if (finishedRoot = finishedWork.stateNode, null === current) try {
					finishedRoot.componentDidMount();
				} catch (error) {
					captureCommitPhaseError(finishedWork, finishedWork.return, error);
				}
				else {
					var prevProps = resolveClassComponentProps(finishedWork.type, current.memoizedProps);
					current = current.memoizedState;
					try {
						finishedRoot.componentDidUpdate(prevProps, current, finishedRoot.__reactInternalSnapshotBeforeUpdate);
					} catch (error$146) {
						captureCommitPhaseError(finishedWork, finishedWork.return, error$146);
					}
				}
				flags & 64 && commitClassCallbacks(finishedWork);
				flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
				break;
			case 3:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				if (flags & 64 && (finishedRoot = finishedWork.updateQueue, null !== finishedRoot)) {
					current = null;
					if (null !== finishedWork.child) switch (finishedWork.child.tag) {
						case 27:
						case 5:
							current = finishedWork.child.stateNode;
							break;
						case 1: current = finishedWork.child.stateNode;
					}
					try {
						commitCallbacks(finishedRoot, current);
					} catch (error) {
						captureCommitPhaseError(finishedWork, finishedWork.return, error);
					}
				}
				break;
			case 27: null === current && flags & 4 && commitHostSingletonAcquisition(finishedWork);
			case 26:
			case 5:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				null === current && flags & 4 && commitHostMount(finishedWork);
				flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
				break;
			case 12:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				break;
			case 31:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				flags & 4 && commitActivityHydrationCallbacks(finishedRoot, finishedWork);
				break;
			case 13:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				flags & 4 && commitSuspenseHydrationCallbacks(finishedRoot, finishedWork);
				flags & 64 && (finishedRoot = finishedWork.memoizedState, null !== finishedRoot && (finishedRoot = finishedRoot.dehydrated, null !== finishedRoot && (finishedWork = retryDehydratedSuspenseBoundary.bind(null, finishedWork), registerSuspenseInstanceRetry(finishedRoot, finishedWork))));
				break;
			case 22:
				flags = null !== finishedWork.memoizedState || offscreenSubtreeIsHidden;
				if (!flags) {
					var newOffscreenSubtreeWasHidden = null !== current && null !== current.memoizedState || offscreenSubtreeWasHidden;
					current = offscreenSubtreeIsHidden;
					prevProps = offscreenSubtreeWasHidden;
					offscreenSubtreeIsHidden = flags;
					(offscreenSubtreeWasHidden = newOffscreenSubtreeWasHidden) && !prevProps ? (flags = 2, 0 !== (finishedWork.subtreeFlags & 8772) && (flags |= 1), recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, flags)) : recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
					offscreenSubtreeIsHidden = current;
					offscreenSubtreeWasHidden = prevProps;
				}
				break;
			case 30:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
				break;
			case 7: flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
			default: recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
		}
	}
	function hideOrUnhideAllChildren(parentFiber, isHidden) {
		for (parentFiber = parentFiber.child; null !== parentFiber;) hideOrUnhideAllChildrenOnFiber(parentFiber, isHidden), parentFiber = parentFiber.sibling;
	}
	function hideOrUnhideAllChildrenOnFiber(fiber, isHidden) {
		switch (fiber.tag) {
			case 5:
			case 26:
				try {
					var instance = fiber.stateNode;
					if (isHidden) {
						var style = instance.style;
						"function" === typeof style.setProperty ? style.setProperty("display", "none", "important") : style.display = "none";
					} else {
						var instance$jscomp$0 = fiber.stateNode, styleProp = fiber.memoizedProps.style, display = void 0 !== styleProp && null !== styleProp && styleProp.hasOwnProperty("display") ? styleProp.display : null;
						instance$jscomp$0.style.display = null == display || "boolean" === typeof display ? "" : ("" + display).trim();
					}
				} catch (error) {
					captureCommitPhaseError(fiber, fiber.return, error);
				}
				hideOrUnhideNearestPortals(fiber, isHidden);
				break;
			case 6:
				try {
					fiber.stateNode.nodeValue = isHidden ? "" : fiber.memoizedProps, viewTransitionMutationContext = !0;
				} catch (error) {
					captureCommitPhaseError(fiber, fiber.return, error);
				}
				break;
			case 18:
				try {
					var instance$jscomp$1 = fiber.stateNode;
					isHidden ? hideOrUnhideDehydratedBoundary(instance$jscomp$1, !0) : hideOrUnhideDehydratedBoundary(fiber.stateNode, !1);
				} catch (error) {
					captureCommitPhaseError(fiber, fiber.return, error);
				}
				break;
			case 22:
			case 23:
				null === fiber.memoizedState && hideOrUnhideAllChildren(fiber, isHidden);
				break;
			default: hideOrUnhideAllChildren(fiber, isHidden);
		}
	}
	function hideOrUnhideNearestPortals(parentFiber, isHidden$jscomp$0) {
		if (parentFiber.subtreeFlags & 67108864) for (parentFiber = parentFiber.child; null !== parentFiber;) {
			a: {
				var fiber = parentFiber, isHidden = isHidden$jscomp$0;
				switch (fiber.tag) {
					case 4:
						hideOrUnhideAllChildrenOnFiber(fiber, isHidden);
						break a;
					case 22:
						null === fiber.memoizedState && hideOrUnhideNearestPortals(fiber, isHidden);
						break a;
					default: hideOrUnhideNearestPortals(fiber, isHidden);
				}
			}
			parentFiber = parentFiber.sibling;
		}
	}
	function detachFiberAfterEffects(fiber) {
		var alternate = fiber.alternate;
		null !== alternate && (fiber.alternate = null, detachFiberAfterEffects(alternate));
		fiber.child = null;
		fiber.deletions = null;
		fiber.sibling = null;
		5 === fiber.tag && (alternate = fiber.stateNode, null !== alternate && detachDeletedInstance(alternate));
		fiber.stateNode = null;
		fiber.return = null;
		fiber.dependencies = null;
		fiber.memoizedProps = null;
		fiber.memoizedState = null;
		fiber.pendingProps = null;
		fiber.stateNode = null;
		fiber.updateQueue = null;
	}
	var hostParent = null, hostParentIsContainer = !1;
	function recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, parent) {
		for (parent = parent.child; null !== parent;) commitDeletionEffectsOnFiber(finishedRoot, nearestMountedAncestor, parent), parent = parent.sibling;
	}
	function commitDeletionEffectsOnFiber(finishedRoot, nearestMountedAncestor, deletedFiber) {
		if (injectedHook && "function" === typeof injectedHook.onCommitFiberUnmount) try {
			injectedHook.onCommitFiberUnmount(rendererID, deletedFiber);
		} catch (err) {}
		switch (deletedFiber.tag) {
			case 26:
				offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor);
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				deletedFiber.memoizedState ? deletedFiber.memoizedState.count-- : deletedFiber.stateNode && !offscreenSubtreeWasHidden && (deletedFiber = deletedFiber.stateNode, deletedFiber.parentNode.removeChild(deletedFiber));
				break;
			case 27:
				offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor);
				commitFragmentInstanceDeletionEffects(deletedFiber);
				var prevHostParent = hostParent, prevHostParentIsContainer = hostParentIsContainer;
				isSingletonScope(deletedFiber.type) && (hostParent = deletedFiber.stateNode, hostParentIsContainer = !1);
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				releaseSingletonInstance(deletedFiber.stateNode, deletedFiber.type, deletedFiber.memoizedProps);
				hostParent = prevHostParent;
				hostParentIsContainer = prevHostParentIsContainer;
				break;
			case 5: offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor), commitFragmentInstanceDeletionEffects(deletedFiber);
			case 6:
				6 === deletedFiber.tag && commitFragmentInstanceDeletionEffects(deletedFiber);
				prevHostParent = hostParent;
				prevHostParentIsContainer = hostParentIsContainer;
				hostParent = null;
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				hostParent = prevHostParent;
				hostParentIsContainer = prevHostParentIsContainer;
				if (null !== hostParent) if (hostParentIsContainer) try {
					(9 === hostParent.nodeType ? hostParent.body : "HTML" === hostParent.nodeName ? hostParent.ownerDocument.body : hostParent).removeChild(deletedFiber.stateNode), viewTransitionMutationContext = !0;
				} catch (error) {
					captureCommitPhaseError(deletedFiber, nearestMountedAncestor, error);
				}
				else try {
					hostParent.removeChild(deletedFiber.stateNode), viewTransitionMutationContext = !0;
				} catch (error) {
					captureCommitPhaseError(deletedFiber, nearestMountedAncestor, error);
				}
				break;
			case 18:
				null !== hostParent && (hostParentIsContainer ? (finishedRoot = hostParent, clearHydrationBoundary(9 === finishedRoot.nodeType ? finishedRoot.body : "HTML" === finishedRoot.nodeName ? finishedRoot.ownerDocument.body : finishedRoot, deletedFiber.stateNode), retryIfBlockedOn(finishedRoot)) : clearHydrationBoundary(hostParent, deletedFiber.stateNode));
				break;
			case 4:
				prevHostParent = hostParent;
				prevHostParentIsContainer = hostParentIsContainer;
				hostParent = deletedFiber.stateNode.containerInfo;
				hostParentIsContainer = !0;
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				hostParent = prevHostParent;
				hostParentIsContainer = prevHostParentIsContainer;
				break;
			case 0:
			case 11:
			case 14:
			case 15:
				commitHookEffectListUnmount(2, deletedFiber, nearestMountedAncestor);
				offscreenSubtreeWasHidden || commitHookEffectListUnmount(4, deletedFiber, nearestMountedAncestor);
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				break;
			case 1:
				offscreenSubtreeWasHidden || (safelyDetachRef(deletedFiber, nearestMountedAncestor), prevHostParent = deletedFiber.stateNode, "function" === typeof prevHostParent.componentWillUnmount && safelyCallComponentWillUnmount(deletedFiber, nearestMountedAncestor, prevHostParent));
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				break;
			case 21:
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				break;
			case 22:
				offscreenSubtreeWasHidden = (prevHostParent = offscreenSubtreeWasHidden) || null !== deletedFiber.memoizedState;
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				offscreenSubtreeWasHidden = prevHostParent;
				break;
			case 30:
				safelyDetachRef(deletedFiber, nearestMountedAncestor);
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				break;
			case 7:
				offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor);
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				break;
			default: recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
		}
	}
	function commitActivityHydrationCallbacks(finishedRoot, finishedWork) {
		if (null === finishedWork.memoizedState && (finishedRoot = finishedWork.alternate, null !== finishedRoot && (finishedRoot = finishedRoot.memoizedState, null !== finishedRoot))) {
			finishedRoot = finishedRoot.dehydrated;
			try {
				retryIfBlockedOn(finishedRoot);
			} catch (error) {
				captureCommitPhaseError(finishedWork, finishedWork.return, error);
			}
		}
	}
	function commitSuspenseHydrationCallbacks(finishedRoot, finishedWork) {
		if (null === finishedWork.memoizedState && (finishedRoot = finishedWork.alternate, null !== finishedRoot && (finishedRoot = finishedRoot.memoizedState, null !== finishedRoot && (finishedRoot = finishedRoot.dehydrated, null !== finishedRoot)))) try {
			retryIfBlockedOn(finishedRoot);
		} catch (error) {
			captureCommitPhaseError(finishedWork, finishedWork.return, error);
		}
	}
	function getRetryCache(finishedWork) {
		switch (finishedWork.tag) {
			case 31:
			case 13:
			case 19:
				var retryCache = finishedWork.stateNode;
				null === retryCache && (retryCache = finishedWork.stateNode = new PossiblyWeakSet());
				return retryCache;
			case 22: return finishedWork = finishedWork.stateNode, retryCache = finishedWork._retryCache, null === retryCache && (retryCache = finishedWork._retryCache = new PossiblyWeakSet()), retryCache;
			default: throw Error(formatProdErrorMessage(435, finishedWork.tag));
		}
	}
	function attachSuspenseRetryListeners(finishedWork, wakeables) {
		var retryCache = getRetryCache(finishedWork);
		wakeables.forEach(function(wakeable) {
			if (!retryCache.has(wakeable)) {
				retryCache.add(wakeable);
				var retry = resolveRetryWakeable.bind(null, finishedWork, wakeable);
				wakeable.then(retry, retry);
			}
		});
	}
	function recursivelyTraverseMutationEffects(root$jscomp$0, parentFiber, lanes) {
		var deletions = parentFiber.deletions;
		if (null !== deletions) for (var i = 0; i < deletions.length; i++) {
			var childToDelete = deletions[i], root = root$jscomp$0, returnFiber = parentFiber, parent = returnFiber;
			a: for (; null !== parent;) {
				switch (parent.tag) {
					case 27:
						if (isSingletonScope(parent.type)) {
							hostParent = parent.stateNode;
							hostParentIsContainer = !1;
							break a;
						}
						break;
					case 5:
						hostParent = parent.stateNode;
						hostParentIsContainer = !1;
						break a;
					case 3:
					case 4:
						hostParent = parent.stateNode.containerInfo;
						hostParentIsContainer = !0;
						break a;
				}
				parent = parent.return;
			}
			if (null === hostParent) throw Error(formatProdErrorMessage(160));
			commitDeletionEffectsOnFiber(root, returnFiber, childToDelete);
			hostParent = null;
			hostParentIsContainer = !1;
			root = childToDelete.alternate;
			null !== root && (root.return = null);
			childToDelete.return = null;
		}
		if (parentFiber.subtreeFlags & 13886) for (parentFiber = parentFiber.child; null !== parentFiber;) commitMutationEffectsOnFiber(parentFiber, root$jscomp$0, lanes), parentFiber = parentFiber.sibling;
	}
	var currentHoistableRoot = null;
	function commitMutationEffectsOnFiber(finishedWork, root, lanes) {
		var current = finishedWork.alternate, flags = finishedWork.flags;
		switch (finishedWork.tag) {
			case 0:
			case 11:
			case 14:
			case 15:
				if (flags & 4 && (current = finishedWork.updateQueue, current = null !== current ? current.events : null, null !== current)) for (var ii = 0; ii < current.length; ii++) {
					var _eventPayloads$ii2 = current[ii];
					_eventPayloads$ii2.ref.impl = _eventPayloads$ii2.nextImpl;
				}
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				flags & 4 && (commitHookEffectListUnmount(3, finishedWork, finishedWork.return), commitHookEffectListMount(3, finishedWork), commitHookEffectListUnmount(5, finishedWork, finishedWork.return));
				break;
			case 1:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
				flags & 64 && offscreenSubtreeIsHidden && (finishedWork = finishedWork.updateQueue, null !== finishedWork && (root = finishedWork.callbacks, null !== root && (lanes = finishedWork.shared.hiddenCallbacks, finishedWork.shared.hiddenCallbacks = null === lanes ? root : lanes.concat(root))));
				break;
			case 26:
				ii = currentHoistableRoot;
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
				if (flags & 4) if (flags = null !== current ? current.memoizedState : null, lanes = finishedWork.memoizedState, null === current) if (null === lanes) if (null === finishedWork.stateNode) if (offscreenSubtreeIsHidden) finishedWork.stateNode = createHoistableInstance(finishedWork.type, finishedWork.memoizedProps, root.containerInfo, finishedWork);
				else {
					a: {
						root = finishedWork.type;
						lanes = finishedWork.memoizedProps;
						flags = ii.ownerDocument || ii;
						b: switch (root) {
							case "title":
								current = flags.getElementsByTagName("title")[0];
								if (!current || current[internalHoistableMarker] || current[internalInstanceKey] || "http://www.w3.org/2000/svg" === current.namespaceURI || current.hasAttribute("itemprop")) current = flags.createElement(root), flags.head.insertBefore(current, flags.querySelector("head > title"));
								setInitialProperties(current, root, lanes);
								current[internalInstanceKey] = finishedWork;
								markNodeAsHoistable(current);
								root = current;
								break a;
							case "link":
								if (ii = getHydratableHoistableCache("link", "href", flags).get(root + (lanes.href || ""))) {
									for (_eventPayloads$ii2 = 0; _eventPayloads$ii2 < ii.length; _eventPayloads$ii2++) if (current = ii[_eventPayloads$ii2], current.getAttribute("href") === (null == lanes.href || "" === lanes.href ? null : lanes.href) && current.getAttribute("rel") === (null == lanes.rel ? null : lanes.rel) && current.getAttribute("title") === (null == lanes.title ? null : lanes.title) && current.getAttribute("crossorigin") === (null == lanes.crossOrigin ? null : lanes.crossOrigin)) {
										ii.splice(_eventPayloads$ii2, 1);
										break b;
									}
								}
								current = flags.createElement(root);
								setInitialProperties(current, root, lanes);
								flags.head.appendChild(current);
								break;
							case "meta":
								if (ii = getHydratableHoistableCache("meta", "content", flags).get(root + (lanes.content || ""))) {
									for (_eventPayloads$ii2 = 0; _eventPayloads$ii2 < ii.length; _eventPayloads$ii2++) if (current = ii[_eventPayloads$ii2], current.getAttribute("content") === (null == lanes.content ? null : "" + lanes.content) && current.getAttribute("name") === (null == lanes.name ? null : lanes.name) && current.getAttribute("property") === (null == lanes.property ? null : lanes.property) && current.getAttribute("http-equiv") === (null == lanes.httpEquiv ? null : lanes.httpEquiv) && current.getAttribute("charset") === (null == lanes.charSet ? null : lanes.charSet)) {
										ii.splice(_eventPayloads$ii2, 1);
										break b;
									}
								}
								current = flags.createElement(root);
								setInitialProperties(current, root, lanes);
								flags.head.appendChild(current);
								break;
							default: throw Error(formatProdErrorMessage(468, root));
						}
						current[internalInstanceKey] = finishedWork;
						markNodeAsHoistable(current);
						root = current;
					}
					finishedWork.stateNode = root;
				}
				else offscreenSubtreeIsHidden || mountHoistable(ii, finishedWork.type, finishedWork.stateNode);
				else finishedWork.stateNode = acquireResource(ii, lanes, finishedWork.memoizedProps);
				else flags !== lanes ? (null === flags ? (root = current.stateNode, null === root || offscreenSubtreeWasHidden || root.parentNode.removeChild(root)) : flags.count--, null === lanes ? offscreenSubtreeIsHidden || mountHoistable(ii, finishedWork.type, finishedWork.stateNode) : acquireResource(ii, lanes, finishedWork.memoizedProps)) : null === lanes && null !== finishedWork.stateNode && commitHostUpdate(finishedWork, finishedWork.memoizedProps, current.memoizedProps);
				break;
			case 27:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
				null !== current && flags & 4 && commitHostUpdate(finishedWork, finishedWork.memoizedProps, current.memoizedProps);
				break;
			case 5:
				ii = offscreenDirectParentIsHidden;
				offscreenDirectParentIsHidden = !1;
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				offscreenDirectParentIsHidden = ii;
				commitReconciliationEffects(finishedWork);
				flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
				if (finishedWork.flags & 32) {
					root = finishedWork.stateNode;
					try {
						setTextContent(root, ""), viewTransitionMutationContext = !0;
					} catch (error) {
						captureCommitPhaseError(finishedWork, finishedWork.return, error);
					}
				}
				flags & 4 && null != finishedWork.stateNode && (root = finishedWork.memoizedProps, commitHostUpdate(finishedWork, root, null !== current ? current.memoizedProps : root));
				flags & 1024 && (needsFormReset = !0);
				break;
			case 6:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				if (flags & 4) {
					if (null === finishedWork.stateNode) throw Error(formatProdErrorMessage(162));
					root = finishedWork.memoizedProps;
					lanes = finishedWork.stateNode;
					try {
						lanes.nodeValue = root, viewTransitionMutationContext = !0;
					} catch (error) {
						captureCommitPhaseError(finishedWork, finishedWork.return, error);
					}
				}
				break;
			case 3:
				viewTransitionMutationContext = !1;
				tagCaches = null;
				ii = currentHoistableRoot;
				currentHoistableRoot = getHoistableRoot(root.containerInfo);
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				currentHoistableRoot = ii;
				commitReconciliationEffects(finishedWork);
				if (flags & 4 && null !== current && current.memoizedState.isDehydrated) try {
					retryIfBlockedOn(root.containerInfo);
				} catch (error) {
					captureCommitPhaseError(finishedWork, finishedWork.return, error);
				}
				needsFormReset && (needsFormReset = !1, recursivelyResetForms(finishedWork));
				viewTransitionMutationContext = !1;
				break;
			case 4:
				flags = offscreenDirectParentIsHidden;
				offscreenDirectParentIsHidden = offscreenSubtreeIsHidden;
				current = pushMutationContext();
				ii = currentHoistableRoot;
				currentHoistableRoot = getHoistableRoot(finishedWork.stateNode.containerInfo);
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				currentHoistableRoot = ii;
				viewTransitionMutationContext && inUpdateViewTransition && (rootViewTransitionAffected = !0);
				viewTransitionMutationContext = current;
				offscreenDirectParentIsHidden = flags;
				break;
			case 12:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				break;
			case 31:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				flags & 4 && (root = finishedWork.updateQueue, null !== root && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, root)));
				break;
			case 13:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				finishedWork.child.flags & 8192 && null !== finishedWork.memoizedState !== (null !== current && null !== current.memoizedState) && (globalMostRecentFallbackTime = now());
				flags & 4 && (root = finishedWork.updateQueue, null !== root && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, root)));
				break;
			case 22:
				ii = null !== finishedWork.memoizedState;
				_eventPayloads$ii2 = null !== current && null !== current.memoizedState;
				var prevOffscreenSubtreeIsHidden = offscreenSubtreeIsHidden, prevOffscreenSubtreeWasHidden = offscreenSubtreeWasHidden, prevOffscreenDirectParentIsHidden$166 = offscreenDirectParentIsHidden;
				offscreenSubtreeIsHidden = prevOffscreenSubtreeIsHidden || ii;
				offscreenDirectParentIsHidden = prevOffscreenDirectParentIsHidden$166 || ii;
				offscreenSubtreeWasHidden = prevOffscreenSubtreeWasHidden || _eventPayloads$ii2;
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				offscreenSubtreeWasHidden = prevOffscreenSubtreeWasHidden;
				offscreenDirectParentIsHidden = prevOffscreenDirectParentIsHidden$166;
				offscreenSubtreeIsHidden = prevOffscreenSubtreeIsHidden;
				commitReconciliationEffects(finishedWork);
				flags & 8192 && (root = finishedWork.stateNode, root._visibility = ii ? root._visibility & -2 : root._visibility | 1, !ii || null === current || _eventPayloads$ii2 || offscreenSubtreeIsHidden || offscreenSubtreeWasHidden || (root = _eventPayloads$ii2 || offscreenSubtreeWasHidden, lanes = offscreenSubtreeIsHidden, current = offscreenSubtreeWasHidden, offscreenSubtreeIsHidden = ii || offscreenSubtreeIsHidden, offscreenSubtreeWasHidden = root, recursivelyTraverseDisappearLayoutEffects(finishedWork, 2), offscreenSubtreeIsHidden = lanes, offscreenSubtreeWasHidden = current), !ii && offscreenDirectParentIsHidden || hideOrUnhideAllChildren(finishedWork, ii));
				flags & 4 && (root = finishedWork.updateQueue, null !== root && (lanes = root.retryQueue, null !== lanes && (root.retryQueue = null, attachSuspenseRetryListeners(finishedWork, lanes))));
				break;
			case 19:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				flags & 4 && (root = finishedWork.updateQueue, null !== root && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, root)));
				break;
			case 30:
				flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
				flags = pushMutationContext();
				ii = inUpdateViewTransition;
				_eventPayloads$ii2 = (lanes & 335544064) === lanes;
				prevOffscreenSubtreeIsHidden = finishedWork.memoizedProps;
				inUpdateViewTransition = _eventPayloads$ii2 && "none" !== getViewTransitionClassName(prevOffscreenSubtreeIsHidden.default, prevOffscreenSubtreeIsHidden.update);
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				_eventPayloads$ii2 && null !== current && viewTransitionMutationContext && (finishedWork.flags |= 4);
				inUpdateViewTransition = ii;
				viewTransitionMutationContext = flags;
				break;
			case 21: break;
			case 7: flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return)), current && null !== current.stateNode && (current.stateNode._fragmentFiber = finishedWork);
			default: recursivelyTraverseMutationEffects(root, finishedWork, lanes), commitReconciliationEffects(finishedWork);
		}
	}
	function commitReconciliationEffects(finishedWork) {
		var flags = finishedWork.flags;
		if (flags & 2) {
			try {
				for (var hostParentFiber, parentFiber = finishedWork.return; null !== parentFiber;) {
					if (isHostParent(parentFiber)) {
						hostParentFiber = parentFiber;
						break;
					}
					parentFiber = parentFiber.return;
				}
				parentFiber = null;
				for (var parent = finishedWork.return; null !== parent;) {
					if (isFragmentInstanceParent(parent)) {
						var fragmentInstance = parent.stateNode;
						null === parentFiber ? parentFiber = [fragmentInstance] : parentFiber.push(fragmentInstance);
					}
					if (isFragmentInstanceHostBoundary(parent)) break;
					parent = parent.return;
				}
				var JSCompiler_inline_result = parentFiber;
				if (null == hostParentFiber) throw Error(formatProdErrorMessage(160));
				switch (hostParentFiber.tag) {
					case 27:
						var parent$jscomp$0 = hostParentFiber.stateNode;
						insertOrAppendPlacementNode(finishedWork, getHostSibling(finishedWork), parent$jscomp$0, JSCompiler_inline_result);
						break;
					case 5:
						var parent$149 = hostParentFiber.stateNode;
						hostParentFiber.flags & 32 && (setTextContent(parent$149, ""), hostParentFiber.flags &= -33);
						insertOrAppendPlacementNode(finishedWork, getHostSibling(finishedWork), parent$149, JSCompiler_inline_result);
						break;
					case 3:
					case 4:
						var parent$151 = hostParentFiber.stateNode.containerInfo;
						insertOrAppendPlacementNodeIntoContainer(finishedWork, getHostSibling(finishedWork), parent$151, JSCompiler_inline_result);
						break;
					default: throw Error(formatProdErrorMessage(161));
				}
			} catch (error) {
				captureCommitPhaseError(finishedWork, finishedWork.return, error);
			}
			finishedWork.flags &= -3;
		}
		flags & 4096 && (finishedWork.flags &= -4097);
	}
	function recursivelyResetForms(parentFiber) {
		if (parentFiber.subtreeFlags & 1024) for (parentFiber = parentFiber.child; null !== parentFiber;) {
			var fiber = parentFiber;
			recursivelyResetForms(fiber);
			5 === fiber.tag && fiber.flags & 1024 && (fiber = fiber.stateNode, _enabled = !0, fiber.reset(), _enabled = !1);
			parentFiber = parentFiber.sibling;
		}
	}
	function recursivelyTraverseAfterMutationEffects(root, parentFiber) {
		if (parentFiber.subtreeFlags & 9270) for (parentFiber = parentFiber.child; null !== parentFiber;) commitAfterMutationEffectsOnFiber(parentFiber, root), parentFiber = parentFiber.sibling;
		else measureNestedViewTransitions(parentFiber, !1);
	}
	function commitAfterMutationEffectsOnFiber(finishedWork, root) {
		var current = finishedWork.alternate;
		if (null === current) commitEnterViewTransitions(finishedWork, !1);
		else switch (finishedWork.tag) {
			case 3:
				rootViewTransitionNameCanceled = viewTransitionContextChanged = !1;
				pushViewTransitionCancelableScope();
				recursivelyTraverseAfterMutationEffects(root, finishedWork);
				if (!viewTransitionContextChanged && !rootViewTransitionAffected) {
					finishedWork = viewTransitionCancelableChildren;
					if (null !== finishedWork) for (var i = 0; i < finishedWork.length; i += 3) {
						current = finishedWork[i];
						var oldName = finishedWork[i + 1];
						restoreViewTransitionName(current, finishedWork[i + 2]);
						current = current.ownerDocument.documentElement;
						null !== current && current.animate({
							opacity: [0, 0],
							pointerEvents: ["none", "none"]
						}, {
							duration: 0,
							fill: "forwards",
							pseudoElement: "::view-transition-group(" + oldName + ")"
						});
					}
					finishedWork = root.containerInfo;
					finishedWork = 9 === finishedWork.nodeType ? finishedWork.documentElement : finishedWork.ownerDocument.documentElement;
					null !== finishedWork && "" === finishedWork.style.viewTransitionName && (finishedWork.style.viewTransitionName = "none", finishedWork.animate({
						opacity: [0, 0],
						pointerEvents: ["none", "none"]
					}, {
						duration: 0,
						fill: "forwards",
						pseudoElement: "::view-transition-group(root)"
					}), finishedWork.animate({
						width: [0, 0],
						height: [0, 0]
					}, {
						duration: 0,
						fill: "forwards",
						pseudoElement: "::view-transition"
					}));
					rootViewTransitionNameCanceled = !0;
				}
				viewTransitionCancelableChildren = null;
				break;
			case 5:
				recursivelyTraverseAfterMutationEffects(root, finishedWork);
				break;
			case 4:
				i = viewTransitionContextChanged;
				viewTransitionContextChanged = !1;
				recursivelyTraverseAfterMutationEffects(root, finishedWork);
				viewTransitionContextChanged && (rootViewTransitionAffected = !0);
				viewTransitionContextChanged = i;
				break;
			case 22:
				null === finishedWork.memoizedState && (null !== current.memoizedState ? commitEnterViewTransitions(finishedWork, !1) : recursivelyTraverseAfterMutationEffects(root, finishedWork));
				break;
			case 30:
				i = viewTransitionContextChanged;
				oldName = pushViewTransitionCancelableScope();
				viewTransitionContextChanged = !1;
				recursivelyTraverseAfterMutationEffects(root, finishedWork);
				viewTransitionContextChanged && (finishedWork.flags |= 4);
				var props = finishedWork.memoizedProps, state = finishedWork.stateNode;
				root = getViewTransitionName(props, state);
				state = getViewTransitionName(current.memoizedProps, state);
				var className = getViewTransitionClassName(props.default, props.update);
				"none" === className ? root = !1 : (props = current.memoizedState, current.memoizedState = null, current = finishedWork.child, viewTransitionHostInstanceIdx = 0, root = measureViewTransitionHostInstancesRecursive(finishedWork, current, root, state, className, props, !0), viewTransitionHostInstanceIdx !== (null === props ? 0 : props.length) && (finishedWork.flags |= 32));
				0 !== (finishedWork.flags & 4) && root ? (scheduleViewTransitionEvent(finishedWork, finishedWork.memoizedProps.onUpdate), viewTransitionCancelableChildren = oldName) : null !== oldName && (oldName.push.apply(oldName, viewTransitionCancelableChildren), viewTransitionCancelableChildren = oldName);
				viewTransitionContextChanged = 0 !== (finishedWork.flags & 32) ? !0 : i;
				break;
			default: recursivelyTraverseAfterMutationEffects(root, finishedWork);
		}
	}
	function recursivelyTraverseLayoutEffects(root, parentFiber) {
		if (parentFiber.subtreeFlags & 8772) for (parentFiber = parentFiber.child; null !== parentFiber;) commitLayoutEffectOnFiber(root, parentFiber.alternate, parentFiber), parentFiber = parentFiber.sibling;
	}
	function recursivelyTraverseDisappearLayoutEffects(parentFiber, layoutEffectTraversalFlags$jscomp$0) {
		for (parentFiber = parentFiber.child; null !== parentFiber;) {
			var finishedWork = parentFiber, layoutEffectTraversalFlags = layoutEffectTraversalFlags$jscomp$0;
			switch (finishedWork.tag) {
				case 0:
				case 11:
				case 14:
				case 15:
					commitHookEffectListUnmount(4, finishedWork, finishedWork.return);
					recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
					break;
				case 1:
					safelyDetachRef(finishedWork, finishedWork.return);
					var instance = finishedWork.stateNode;
					"function" === typeof instance.componentWillUnmount && safelyCallComponentWillUnmount(finishedWork, finishedWork.return, instance);
					recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
					break;
				case 27: 0 !== (layoutEffectTraversalFlags & 2) && releaseSingletonInstance(finishedWork.stateNode, finishedWork.type, finishedWork.memoizedProps);
				case 5:
					safelyDetachRef(finishedWork, finishedWork.return);
					5 !== finishedWork.tag && 27 !== finishedWork.tag || commitFragmentInstanceDeletionEffects(finishedWork);
					recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
					break;
				case 6:
					commitFragmentInstanceDeletionEffects(finishedWork);
					break;
				case 26:
					safelyDetachRef(finishedWork, finishedWork.return);
					instance = finishedWork.stateNode;
					null !== finishedWork.memoizedState || null === instance || offscreenSubtreeWasHidden || instance.parentNode.removeChild(instance);
					recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
					break;
				case 22:
					null === finishedWork.memoizedState && recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
					break;
				case 30:
					safelyDetachRef(finishedWork, finishedWork.return);
					recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
					break;
				case 7: safelyDetachRef(finishedWork, finishedWork.return);
				default: recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
			}
			parentFiber = parentFiber.sibling;
		}
	}
	function recursivelyTraverseReappearLayoutEffects(finishedRoot$jscomp$0, parentFiber, layoutEffectTraversalFlags) {
		layoutEffectTraversalFlags = 0 !== (parentFiber.subtreeFlags & 8772) ? layoutEffectTraversalFlags : layoutEffectTraversalFlags & -2;
		for (parentFiber = parentFiber.child; null !== parentFiber;) {
			var current = parentFiber.alternate, finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, flags = finishedWork.flags, includeWorkInProgressEffects = 0 !== (layoutEffectTraversalFlags & 1);
			switch (finishedWork.tag) {
				case 0:
				case 11:
				case 15:
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					commitHookEffectListMount(4, finishedWork);
					break;
				case 1:
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					current = finishedWork;
					finishedRoot = current.stateNode;
					if ("function" === typeof finishedRoot.componentDidMount) try {
						finishedRoot.componentDidMount();
					} catch (error) {
						captureCommitPhaseError(current, current.return, error);
					}
					current = finishedWork;
					finishedRoot = current.updateQueue;
					if (null !== finishedRoot) {
						var instance = current.stateNode;
						try {
							var hiddenCallbacks = finishedRoot.shared.hiddenCallbacks;
							if (null !== hiddenCallbacks) for (finishedRoot.shared.hiddenCallbacks = null, finishedRoot = 0; finishedRoot < hiddenCallbacks.length; finishedRoot++) callCallback(hiddenCallbacks[finishedRoot], instance);
						} catch (error) {
							captureCommitPhaseError(current, current.return, error);
						}
					}
					includeWorkInProgressEffects && flags & 64 && commitClassCallbacks(finishedWork);
					safelyAttachRef(finishedWork, finishedWork.return);
					break;
				case 27: 0 !== (layoutEffectTraversalFlags & 2) && commitHostSingletonAcquisition(finishedWork);
				case 5:
					5 !== finishedWork.tag && 27 !== finishedWork.tag || commitFragmentInstanceInsertionEffects(finishedWork);
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					includeWorkInProgressEffects && null === current && flags & 4 && commitHostMount(finishedWork);
					safelyAttachRef(finishedWork, finishedWork.return);
					break;
				case 6:
					commitFragmentInstanceInsertionEffects(finishedWork);
					break;
				case 26:
					instance = finishedWork.stateNode;
					null !== finishedWork.memoizedState || null === instance || offscreenSubtreeIsHidden || mountHoistable(getHoistableRoot(instance.ownerDocument), finishedWork.type, instance);
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					includeWorkInProgressEffects && null === current && flags & 4 && commitHostMount(finishedWork);
					safelyAttachRef(finishedWork, finishedWork.return);
					break;
				case 12:
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					break;
				case 31:
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					includeWorkInProgressEffects && flags & 4 && commitActivityHydrationCallbacks(finishedRoot, finishedWork);
					break;
				case 13:
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					includeWorkInProgressEffects && flags & 4 && commitSuspenseHydrationCallbacks(finishedRoot, finishedWork);
					break;
				case 22:
					null === finishedWork.memoizedState && recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					safelyAttachRef(finishedWork, finishedWork.return);
					break;
				case 30:
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					safelyAttachRef(finishedWork, finishedWork.return);
					break;
				case 7: safelyAttachRef(finishedWork, finishedWork.return);
				default: recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
			}
			parentFiber = parentFiber.sibling;
		}
	}
	function commitOffscreenPassiveMountEffects(current, finishedWork) {
		var previousCache = null;
		null !== current && null !== current.memoizedState && null !== current.memoizedState.cachePool && (previousCache = current.memoizedState.cachePool.pool);
		current = null;
		null !== finishedWork.memoizedState && null !== finishedWork.memoizedState.cachePool && (current = finishedWork.memoizedState.cachePool.pool);
		current !== previousCache && (null != current && current.refCount++, null != previousCache && releaseCache(previousCache));
	}
	function commitCachePassiveMountEffect(current, finishedWork) {
		current = null;
		null !== finishedWork.alternate && (current = finishedWork.alternate.memoizedState.cache);
		finishedWork = finishedWork.memoizedState.cache;
		finishedWork !== current && (finishedWork.refCount++, null != current && releaseCache(current));
	}
	function recursivelyTraversePassiveMountEffects(root, parentFiber, committedLanes, committedTransitions) {
		var isViewTransitionEligible = (committedLanes & 335544064) === committedLanes;
		if (parentFiber.subtreeFlags & (isViewTransitionEligible ? 10262 : 10256)) for (parentFiber = parentFiber.child; null !== parentFiber;) commitPassiveMountOnFiber(root, parentFiber, committedLanes, committedTransitions), parentFiber = parentFiber.sibling;
		else isViewTransitionEligible && restoreNestedViewTransitions(parentFiber);
	}
	function commitPassiveMountOnFiber(finishedRoot, finishedWork, committedLanes, committedTransitions) {
		var isViewTransitionEligible = (committedLanes & 335544064) === committedLanes;
		isViewTransitionEligible && null === finishedWork.alternate && null !== finishedWork.return && null !== finishedWork.return.alternate && restoreEnterOrExitViewTransitions(finishedWork);
		var flags = finishedWork.flags;
		switch (finishedWork.tag) {
			case 0:
			case 11:
			case 15:
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				flags & 2048 && commitHookEffectListMount(9, finishedWork);
				break;
			case 1:
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				break;
			case 3:
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				isViewTransitionEligible && rootViewTransitionNameCanceled && (finishedRoot = finishedRoot.containerInfo, finishedRoot = 9 === finishedRoot.nodeType ? finishedRoot.body : "HTML" === finishedRoot.nodeName ? finishedRoot.ownerDocument.body : finishedRoot, "root" === finishedRoot.style.viewTransitionName && (finishedRoot.style.viewTransitionName = ""), finishedRoot = finishedRoot.ownerDocument.documentElement, null !== finishedRoot && "none" === finishedRoot.style.viewTransitionName && (finishedRoot.style.viewTransitionName = ""));
				flags & 2048 && (flags = null, null !== finishedWork.alternate && (flags = finishedWork.alternate.memoizedState.cache), finishedWork = finishedWork.memoizedState.cache, finishedWork !== flags && (finishedWork.refCount++, null != flags && releaseCache(flags)));
				break;
			case 12:
				if (flags & 2048) {
					recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
					flags = finishedWork.stateNode;
					try {
						var _finishedWork$memoize2 = finishedWork.memoizedProps, id = _finishedWork$memoize2.id, onPostCommit = _finishedWork$memoize2.onPostCommit;
						"function" === typeof onPostCommit && onPostCommit(id, null === finishedWork.alternate ? "mount" : "update", flags.passiveEffectDuration, -0);
					} catch (error) {
						captureCommitPhaseError(finishedWork, finishedWork.return, error);
					}
				} else recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				break;
			case 31:
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				break;
			case 13:
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				break;
			case 23: break;
			case 22:
				_finishedWork$memoize2 = finishedWork.stateNode;
				id = finishedWork.alternate;
				null !== finishedWork.memoizedState ? (isViewTransitionEligible && null !== id && null === id.memoizedState && restoreEnterOrExitViewTransitions(id), _finishedWork$memoize2._visibility & 2 ? recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions) : recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork)) : (isViewTransitionEligible && null !== id && null !== id.memoizedState && restoreEnterOrExitViewTransitions(finishedWork), _finishedWork$memoize2._visibility & 2 ? recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions) : (_finishedWork$memoize2._visibility |= 2, recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, 0 !== (finishedWork.subtreeFlags & 10256))));
				flags & 2048 && commitOffscreenPassiveMountEffects(id, finishedWork);
				break;
			case 24:
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
				break;
			case 30:
				isViewTransitionEligible && (flags = finishedWork.alternate, null !== flags && (restoreViewTransitionOnHostInstances(flags.child, !0), restoreViewTransitionOnHostInstances(finishedWork.child, !0)));
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				break;
			default: recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
		}
	}
	function recursivelyTraverseReconnectPassiveEffects(finishedRoot$jscomp$0, parentFiber, committedLanes$jscomp$0, committedTransitions$jscomp$0, includeWorkInProgressEffects) {
		includeWorkInProgressEffects = includeWorkInProgressEffects && 0 !== (parentFiber.subtreeFlags & 10256);
		for (parentFiber = parentFiber.child; null !== parentFiber;) {
			var finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, committedLanes = committedLanes$jscomp$0, committedTransitions = committedTransitions$jscomp$0, flags = finishedWork.flags;
			switch (finishedWork.tag) {
				case 0:
				case 11:
				case 15:
					recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects);
					commitHookEffectListMount(8, finishedWork);
					break;
				case 23: break;
				case 22:
					var instance = finishedWork.stateNode;
					null !== finishedWork.memoizedState ? instance._visibility & 2 ? recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects) : recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork) : (instance._visibility |= 2, recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects));
					includeWorkInProgressEffects && flags & 2048 && commitOffscreenPassiveMountEffects(finishedWork.alternate, finishedWork);
					break;
				case 24:
					recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects);
					includeWorkInProgressEffects && flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
					break;
				default: recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects);
			}
			parentFiber = parentFiber.sibling;
		}
	}
	function recursivelyTraverseAtomicPassiveEffects(finishedRoot$jscomp$0, parentFiber) {
		if (parentFiber.subtreeFlags & 10256) for (parentFiber = parentFiber.child; null !== parentFiber;) {
			var finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, flags = finishedWork.flags;
			switch (finishedWork.tag) {
				case 22:
					recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
					flags & 2048 && commitOffscreenPassiveMountEffects(finishedWork.alternate, finishedWork);
					break;
				case 24:
					recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
					flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
					break;
				default: recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
			}
			parentFiber = parentFiber.sibling;
		}
	}
	var suspenseyCommitFlag = 8192;
	function recursivelyAccumulateSuspenseyCommit(parentFiber, committedLanes, suspendedState) {
		if (parentFiber.subtreeFlags & suspenseyCommitFlag) for (parentFiber = parentFiber.child; null !== parentFiber;) accumulateSuspenseyCommitOnFiber(parentFiber, committedLanes, suspendedState), parentFiber = parentFiber.sibling;
	}
	function accumulateSuspenseyCommitOnFiber(fiber, committedLanes, suspendedState) {
		switch (fiber.tag) {
			case 26:
				recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState);
				fiber.flags & suspenseyCommitFlag && (null !== fiber.memoizedState ? suspendResource(suspendedState, currentHoistableRoot, fiber.memoizedState, fiber.memoizedProps) : (fiber = fiber.stateNode, (committedLanes & 335544128) === committedLanes && suspendInstance(suspendedState, fiber)));
				break;
			case 5:
				recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState);
				fiber.flags & suspenseyCommitFlag && (fiber = fiber.stateNode, (committedLanes & 335544128) === committedLanes && suspendInstance(suspendedState, fiber));
				break;
			case 3:
			case 4:
				var previousHoistableRoot = currentHoistableRoot;
				currentHoistableRoot = getHoistableRoot(fiber.stateNode.containerInfo);
				recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState);
				currentHoistableRoot = previousHoistableRoot;
				break;
			case 22:
				null === fiber.memoizedState && (previousHoistableRoot = fiber.alternate, null !== previousHoistableRoot && null !== previousHoistableRoot.memoizedState ? (previousHoistableRoot = suspenseyCommitFlag, suspenseyCommitFlag = 16777216, recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState), suspenseyCommitFlag = previousHoistableRoot) : recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState));
				break;
			case 30:
				if (0 !== (fiber.flags & suspenseyCommitFlag) && (previousHoistableRoot = fiber.memoizedProps.name, null != previousHoistableRoot && "auto" !== previousHoistableRoot)) {
					var state = fiber.stateNode;
					state.paired = null;
					null === appearingViewTransitions && (appearingViewTransitions = /* @__PURE__ */ new Map());
					appearingViewTransitions.set(previousHoistableRoot, state);
				}
				recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState);
				break;
			default: recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState);
		}
	}
	function detachAlternateSiblings(parentFiber) {
		var previousFiber = parentFiber.alternate;
		if (null !== previousFiber && (parentFiber = previousFiber.child, null !== parentFiber)) {
			previousFiber.child = null;
			do
				previousFiber = parentFiber.sibling, parentFiber.sibling = null, parentFiber = previousFiber;
			while (null !== parentFiber);
		}
	}
	function recursivelyTraversePassiveUnmountEffects(parentFiber) {
		var deletions = parentFiber.deletions;
		if (0 !== (parentFiber.flags & 16)) {
			if (null !== deletions) for (var i = 0; i < deletions.length; i++) {
				var childToDelete = deletions[i];
				nextEffect = childToDelete;
				commitPassiveUnmountEffectsInsideOfDeletedTree_begin(childToDelete, parentFiber);
			}
			detachAlternateSiblings(parentFiber);
		}
		if (parentFiber.subtreeFlags & 10256) for (parentFiber = parentFiber.child; null !== parentFiber;) commitPassiveUnmountOnFiber(parentFiber), parentFiber = parentFiber.sibling;
	}
	function commitPassiveUnmountOnFiber(finishedWork) {
		switch (finishedWork.tag) {
			case 0:
			case 11:
			case 15:
				recursivelyTraversePassiveUnmountEffects(finishedWork);
				finishedWork.flags & 2048 && commitHookEffectListUnmount(9, finishedWork, finishedWork.return);
				break;
			case 3:
				recursivelyTraversePassiveUnmountEffects(finishedWork);
				break;
			case 12:
				recursivelyTraversePassiveUnmountEffects(finishedWork);
				break;
			case 22:
				var instance = finishedWork.stateNode;
				null !== finishedWork.memoizedState && instance._visibility & 2 && (null === finishedWork.return || 13 !== finishedWork.return.tag) ? (instance._visibility &= -3, recursivelyTraverseDisconnectPassiveEffects(finishedWork)) : recursivelyTraversePassiveUnmountEffects(finishedWork);
				break;
			default: recursivelyTraversePassiveUnmountEffects(finishedWork);
		}
	}
	function recursivelyTraverseDisconnectPassiveEffects(parentFiber) {
		var deletions = parentFiber.deletions;
		if (0 !== (parentFiber.flags & 16)) {
			if (null !== deletions) for (var i = 0; i < deletions.length; i++) {
				var childToDelete = deletions[i];
				nextEffect = childToDelete;
				commitPassiveUnmountEffectsInsideOfDeletedTree_begin(childToDelete, parentFiber);
			}
			detachAlternateSiblings(parentFiber);
		}
		for (parentFiber = parentFiber.child; null !== parentFiber;) {
			deletions = parentFiber;
			switch (deletions.tag) {
				case 0:
				case 11:
				case 15:
					commitHookEffectListUnmount(8, deletions, deletions.return);
					recursivelyTraverseDisconnectPassiveEffects(deletions);
					break;
				case 22:
					i = deletions.stateNode;
					i._visibility & 2 && (i._visibility &= -3, recursivelyTraverseDisconnectPassiveEffects(deletions));
					break;
				default: recursivelyTraverseDisconnectPassiveEffects(deletions);
			}
			parentFiber = parentFiber.sibling;
		}
	}
	function commitPassiveUnmountEffectsInsideOfDeletedTree_begin(deletedSubtreeRoot, nearestMountedAncestor) {
		for (; null !== nextEffect;) {
			var fiber = nextEffect;
			switch (fiber.tag) {
				case 0:
				case 11:
				case 15:
					commitHookEffectListUnmount(8, fiber, nearestMountedAncestor);
					break;
				case 23:
				case 22:
					if (null !== fiber.memoizedState && null !== fiber.memoizedState.cachePool) {
						var cache = fiber.memoizedState.cachePool.pool;
						null != cache && cache.refCount++;
					}
					break;
				case 24: releaseCache(fiber.memoizedState.cache);
			}
			cache = fiber.child;
			if (null !== cache) cache.return = fiber, nextEffect = cache;
			else a: for (fiber = deletedSubtreeRoot; null !== nextEffect;) {
				cache = nextEffect;
				var sibling = cache.sibling, returnFiber = cache.return;
				detachFiberAfterEffects(cache);
				if (cache === fiber) {
					nextEffect = null;
					break a;
				}
				if (null !== sibling) {
					sibling.return = returnFiber;
					nextEffect = sibling;
					break a;
				}
				nextEffect = returnFiber;
			}
		}
	}
	var DefaultAsyncDispatcher = {
		getCacheForType: function(resourceType) {
			var cache = readContext(CacheContext), cacheForType = cache.data.get(resourceType);
			void 0 === cacheForType && (cacheForType = resourceType(), cache.data.set(resourceType, cacheForType));
			return cacheForType;
		},
		cacheSignal: function() {
			return readContext(CacheContext).controller.signal;
		}
	}, PossiblyWeakMap = "function" === typeof WeakMap ? WeakMap : Map, executionContext = 0, workInProgressRoot = null, workInProgress = null, workInProgressRootRenderLanes = 0, workInProgressSuspendedReason = 0, workInProgressThrownValue = null, workInProgressRootDidSkipSuspendedSiblings = !1, workInProgressRootIsPrerendering = !1, workInProgressRootDidAttachPingListener = !1, entangledRenderLanes = 0, workInProgressRootExitStatus = 0, workInProgressRootSkippedLanes = 0, workInProgressRootInterleavedUpdatedLanes = 0, workInProgressRootPingedLanes = 0, workInProgressDeferredLane = 0, workInProgressSuspendedRetryLanes = 0, workInProgressRootConcurrentErrors = null, workInProgressRootRecoverableErrors = null, workInProgressRootDidIncludeRecursiveRenderUpdate = !1, globalMostRecentFallbackTime = 0, globalMostRecentTransitionTime = 0, workInProgressRootRenderTargetTime = 1e400, workInProgressTransitions = null, legacyErrorBoundariesThatAlreadyFailed = null, pendingEffectsStatus = 0, pendingEffectsRoot = null, pendingFinishedWork = null, pendingEffectsLanes = 0, pendingEffectsRemainingLanes = 0, pendingPassiveTransitions = null, pendingRecoverableErrors = null, pendingViewTransition = null, pendingViewTransitionEvents = null, pendingTransitionTypes = null, nestedUpdateCount = 0, rootWithNestedUpdates = null;
	function requestUpdateLane() {
		return 0 !== (executionContext & 2) && 0 !== workInProgressRootRenderLanes ? workInProgressRootRenderLanes & -workInProgressRootRenderLanes : null !== ReactSharedInternals.T ? requestTransitionLane() : resolveUpdatePriority();
	}
	function requestDeferredLane() {
		if (0 === workInProgressDeferredLane) if (0 === (workInProgressRootRenderLanes & 536870912) || isHydrating) {
			var lane = nextTransitionDeferredLane;
			nextTransitionDeferredLane <<= 1;
			0 === (nextTransitionDeferredLane & 3932160) && (nextTransitionDeferredLane = 262144);
			workInProgressDeferredLane = lane;
		} else workInProgressDeferredLane = 536870912;
		lane = suspenseHandlerStackCursor.current;
		null !== lane && (lane.flags |= 32);
		return workInProgressDeferredLane;
	}
	function scheduleViewTransitionEvent(fiber, callback) {
		if (null != callback) {
			var state = fiber.stateNode, instance = state.ref;
			null === instance && (instance = state.ref = createViewTransitionInstance(getViewTransitionName(fiber.memoizedProps, state)));
			null === pendingViewTransitionEvents && (pendingViewTransitionEvents = []);
			pendingViewTransitionEvents.push(callback.bind(null, instance));
		}
	}
	function scheduleUpdateOnFiber(root, fiber, lane) {
		if (root === workInProgressRoot && (2 === workInProgressSuspendedReason || 9 === workInProgressSuspendedReason) || null !== root.cancelPendingCommit) prepareFreshStack(root, 0), markRootSuspended(root, workInProgressRootRenderLanes, workInProgressDeferredLane, !1);
		markRootUpdated$1(root, lane);
		if (0 === (executionContext & 2) || root !== workInProgressRoot) root === workInProgressRoot && (0 === (executionContext & 2) && (workInProgressRootInterleavedUpdatedLanes |= lane), 4 === workInProgressRootExitStatus && markRootSuspended(root, workInProgressRootRenderLanes, workInProgressDeferredLane, !1)), ensureRootIsScheduled(root);
	}
	function performWorkOnRoot(root$jscomp$0, lanes, forceSync) {
		if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(327));
		var shouldTimeSlice = !forceSync && 0 === (lanes & 127) && 0 === (lanes & root$jscomp$0.expiredLanes) || checkIfRootIsPrerendering(root$jscomp$0, lanes), exitStatus = shouldTimeSlice ? renderRootConcurrent(root$jscomp$0, lanes) : renderRootSync(root$jscomp$0, lanes, !0), renderWasConcurrent = shouldTimeSlice;
		do {
			if (0 === exitStatus) {
				workInProgressRootIsPrerendering && !shouldTimeSlice && markRootSuspended(root$jscomp$0, lanes, 0, !1);
				break;
			} else {
				forceSync = root$jscomp$0.current.alternate;
				if (renderWasConcurrent && !isRenderConsistentWithExternalStores(forceSync)) {
					exitStatus = renderRootSync(root$jscomp$0, lanes, !1);
					renderWasConcurrent = !1;
					continue;
				}
				if (2 === exitStatus) {
					renderWasConcurrent = lanes;
					if (root$jscomp$0.errorRecoveryDisabledLanes & renderWasConcurrent) var JSCompiler_inline_result = 0;
					else JSCompiler_inline_result = root$jscomp$0.pendingLanes & -536870913, JSCompiler_inline_result = 0 !== JSCompiler_inline_result ? JSCompiler_inline_result : JSCompiler_inline_result & 536870912 ? 536870912 : 0;
					if (0 !== JSCompiler_inline_result) {
						lanes = JSCompiler_inline_result;
						a: {
							var root = root$jscomp$0;
							exitStatus = workInProgressRootConcurrentErrors;
							var wasRootDehydrated = root.current.memoizedState.isDehydrated;
							wasRootDehydrated && (prepareFreshStack(root, JSCompiler_inline_result).flags |= 256);
							JSCompiler_inline_result = renderRootSync(root, JSCompiler_inline_result, !1);
							if (2 !== JSCompiler_inline_result && 6 !== JSCompiler_inline_result) {
								if (workInProgressRootDidAttachPingListener && !wasRootDehydrated) {
									root.errorRecoveryDisabledLanes |= renderWasConcurrent;
									workInProgressRootInterleavedUpdatedLanes |= renderWasConcurrent;
									exitStatus = 4;
									break a;
								}
								renderWasConcurrent = workInProgressRootRecoverableErrors;
								workInProgressRootRecoverableErrors = exitStatus;
								null !== renderWasConcurrent && (null === workInProgressRootRecoverableErrors ? workInProgressRootRecoverableErrors = renderWasConcurrent : workInProgressRootRecoverableErrors.push.apply(workInProgressRootRecoverableErrors, renderWasConcurrent));
							}
							exitStatus = JSCompiler_inline_result;
						}
						renderWasConcurrent = !1;
						if (2 !== exitStatus) continue;
					}
				}
				if (1 === exitStatus) {
					prepareFreshStack(root$jscomp$0, 0);
					markRootSuspended(root$jscomp$0, lanes, 0, !0);
					break;
				}
				a: {
					shouldTimeSlice = root$jscomp$0;
					renderWasConcurrent = exitStatus;
					switch (renderWasConcurrent) {
						case 0:
						case 1: throw Error(formatProdErrorMessage(345));
						case 4: if ((lanes & 4194048) !== lanes && (lanes & 62914560) !== lanes) break;
						case 6:
							markRootSuspended(shouldTimeSlice, lanes, workInProgressDeferredLane, !workInProgressRootDidSkipSuspendedSiblings);
							break a;
						case 2:
							workInProgressRootRecoverableErrors = null;
							break;
						case 3:
						case 5: break;
						default: throw Error(formatProdErrorMessage(329));
					}
					if ((lanes & 62914560) === lanes && (exitStatus = globalMostRecentFallbackTime + 300 - now(), 10 < exitStatus)) {
						markRootSuspended(shouldTimeSlice, lanes, workInProgressDeferredLane, !workInProgressRootDidSkipSuspendedSiblings);
						if (0 !== getNextLanes(shouldTimeSlice, 0, !0)) break a;
						pendingEffectsLanes = lanes;
						shouldTimeSlice.timeoutHandle = scheduleTimeout(completeRootWhenReady.bind(null, shouldTimeSlice, forceSync, workInProgressRootRecoverableErrors, workInProgressTransitions, workInProgressRootDidIncludeRecursiveRenderUpdate, lanes, workInProgressDeferredLane, workInProgressRootInterleavedUpdatedLanes, workInProgressSuspendedRetryLanes, workInProgressRootDidSkipSuspendedSiblings, renderWasConcurrent, "Throttled", -0, 0), exitStatus);
						break a;
					}
					completeRootWhenReady(shouldTimeSlice, forceSync, workInProgressRootRecoverableErrors, workInProgressTransitions, workInProgressRootDidIncludeRecursiveRenderUpdate, lanes, workInProgressDeferredLane, workInProgressRootInterleavedUpdatedLanes, workInProgressSuspendedRetryLanes, workInProgressRootDidSkipSuspendedSiblings, renderWasConcurrent, null, -0, 0);
				}
			}
			break;
		} while (1);
		ensureRootIsScheduled(root$jscomp$0);
	}
	function completeRootWhenReady(root, finishedWork, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, lanes, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedCommitReason, completedRenderStartTime, completedRenderEndTime) {
		root.timeoutHandle = -1;
		var subtreeFlags = finishedWork.subtreeFlags, isViewTransitionEligible = (lanes & 335544064) === lanes;
		suspendedCommitReason = null;
		if (isViewTransitionEligible || subtreeFlags & 8192 || 16785408 === (subtreeFlags & 16785408)) {
			if (suspendedCommitReason = {
				stylesheets: null,
				count: 0,
				imgCount: 0,
				imgBytes: 0,
				suspenseyImages: [],
				waitingForImages: !0,
				waitingForViewTransition: !1,
				unsuspend: noop$1
			}, appearingViewTransitions = null, accumulateSuspenseyCommitOnFiber(finishedWork, lanes, suspendedCommitReason), isViewTransitionEligible && (subtreeFlags = suspendedCommitReason, isViewTransitionEligible = root.containerInfo, isViewTransitionEligible = (9 === isViewTransitionEligible.nodeType ? isViewTransitionEligible : isViewTransitionEligible.ownerDocument).__reactViewTransition, null != isViewTransitionEligible && (subtreeFlags.count++, subtreeFlags.waitingForViewTransition = !0, subtreeFlags = onUnsuspend.bind(subtreeFlags), isViewTransitionEligible.finished.then(subtreeFlags, subtreeFlags))), subtreeFlags = (lanes & 62914560) === lanes ? globalMostRecentFallbackTime - now() : (lanes & 4194048) === lanes ? globalMostRecentTransitionTime - now() : 0, subtreeFlags = waitForCommitToBeReady(suspendedCommitReason, subtreeFlags), null !== subtreeFlags) {
				pendingEffectsLanes = lanes;
				root.cancelPendingCommit = subtreeFlags(completeRoot.bind(null, root, finishedWork, lanes, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedCommitReason, null, completedRenderStartTime, completedRenderEndTime));
				markRootSuspended(root, lanes, spawnedLane, !didSkipSuspendedSiblings);
				return;
			}
		}
		completeRoot(root, finishedWork, lanes, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedCommitReason);
	}
	function isRenderConsistentWithExternalStores(finishedWork) {
		for (var node = finishedWork;;) {
			var tag = node.tag;
			if ((0 === tag || 11 === tag || 15 === tag) && node.flags & 16384 && (tag = node.updateQueue, null !== tag && (tag = tag.stores, null !== tag))) for (var i = 0; i < tag.length; i++) {
				var check = tag[i], getSnapshot = check.getSnapshot;
				check = check.value;
				try {
					if (!objectIs(getSnapshot(), check)) return !1;
				} catch (error) {
					return !1;
				}
			}
			tag = node.child;
			if (node.subtreeFlags & 16384 && null !== tag) tag.return = node, node = tag;
			else {
				if (node === finishedWork) break;
				for (; null === node.sibling;) {
					if (null === node.return || node.return === finishedWork) return !0;
					node = node.return;
				}
				node.sibling.return = node.return;
				node = node.sibling;
			}
		}
		return !0;
	}
	function markRootSuspended(root, suspendedLanes, spawnedLane, didAttemptEntireTree) {
		suspendedLanes = getEntangledLanes(root, suspendedLanes);
		suspendedLanes &= ~workInProgressRootPingedLanes;
		suspendedLanes &= ~workInProgressRootInterleavedUpdatedLanes;
		root.suspendedLanes |= suspendedLanes;
		root.pingedLanes &= ~suspendedLanes;
		didAttemptEntireTree && (root.warmLanes |= suspendedLanes);
		didAttemptEntireTree = root.expirationTimes;
		for (var lanes = suspendedLanes; 0 < lanes;) {
			var index$6 = 31 - clz32(lanes), lane = 1 << index$6;
			didAttemptEntireTree[index$6] = -1;
			lanes &= ~lane;
		}
		0 !== spawnedLane && markSpawnedDeferredLane(root, spawnedLane, suspendedLanes);
	}
	function flushSyncWork$1() {
		return 0 === (executionContext & 6) ? (flushSyncWorkAcrossRoots_impl(0, !1), !1) : !0;
	}
	function resetWorkInProgressStack() {
		if (null !== workInProgress) {
			if (0 === workInProgressSuspendedReason) var interruptedWork = workInProgress.return;
			else interruptedWork = workInProgress, lastContextDependency = currentlyRenderingFiber$1 = null, resetHooksOnUnwind(interruptedWork), thenableState$1 = null, thenableIndexCounter$1 = 0, interruptedWork = workInProgress;
			for (; null !== interruptedWork;) unwindInterruptedWork(interruptedWork.alternate, interruptedWork), interruptedWork = interruptedWork.return;
			workInProgress = null;
		}
	}
	function prepareFreshStack(root, lanes) {
		var timeoutHandle = root.timeoutHandle;
		-1 !== timeoutHandle && (root.timeoutHandle = -1, cancelTimeout(timeoutHandle));
		timeoutHandle = root.cancelPendingCommit;
		null !== timeoutHandle && (root.cancelPendingCommit = null, timeoutHandle());
		pendingEffectsLanes = 0;
		resetWorkInProgressStack();
		workInProgressRoot = root;
		workInProgress = timeoutHandle = createWorkInProgress(root.current, null);
		workInProgressRootRenderLanes = lanes;
		workInProgressSuspendedReason = 0;
		workInProgressThrownValue = null;
		workInProgressRootDidSkipSuspendedSiblings = !1;
		workInProgressRootIsPrerendering = checkIfRootIsPrerendering(root, lanes);
		workInProgressRootDidAttachPingListener = !1;
		workInProgressSuspendedRetryLanes = workInProgressDeferredLane = workInProgressRootPingedLanes = workInProgressRootInterleavedUpdatedLanes = workInProgressRootSkippedLanes = workInProgressRootExitStatus = 0;
		workInProgressRootRecoverableErrors = workInProgressRootConcurrentErrors = null;
		workInProgressRootDidIncludeRecursiveRenderUpdate = !1;
		entangledRenderLanes = getEntangledLanes(root, lanes);
		finishQueueingConcurrentUpdates();
		return timeoutHandle;
	}
	function handleThrow(root, thrownValue) {
		currentlyRenderingFiber = null;
		ReactSharedInternals.H = ContextOnlyDispatcher;
		thrownValue === SuspenseException || thrownValue === SuspenseActionException ? (thrownValue = getSuspendedThenable(), workInProgressSuspendedReason = 3) : thrownValue === SuspenseyCommitException ? (thrownValue = getSuspendedThenable(), workInProgressSuspendedReason = 4) : workInProgressSuspendedReason = thrownValue === SelectiveHydrationException ? 8 : null !== thrownValue && "object" === typeof thrownValue && "function" === typeof thrownValue.then ? 6 : 1;
		workInProgressThrownValue = thrownValue;
		null === workInProgress && (workInProgressRootExitStatus = 1, logUncaughtError(root, createCapturedValueAtFiber(thrownValue, root.current)));
	}
	function shouldRemainOnPreviousScreen() {
		var handler = suspenseHandlerStackCursor.current;
		return null === handler ? !0 : (workInProgressRootRenderLanes & 4194048) === workInProgressRootRenderLanes ? null === shellBoundary ? !0 : !1 : (workInProgressRootRenderLanes & 62914560) === workInProgressRootRenderLanes || 0 !== (workInProgressRootRenderLanes & 536870912) ? handler === shellBoundary : !1;
	}
	function pushDispatcher() {
		var prevDispatcher = ReactSharedInternals.H;
		ReactSharedInternals.H = ContextOnlyDispatcher;
		return null === prevDispatcher ? ContextOnlyDispatcher : prevDispatcher;
	}
	function pushAsyncDispatcher() {
		var prevAsyncDispatcher = ReactSharedInternals.A;
		ReactSharedInternals.A = DefaultAsyncDispatcher;
		return prevAsyncDispatcher;
	}
	function renderDidSuspendDelayIfPossible() {
		workInProgressRootExitStatus = 4;
		workInProgressRootDidSkipSuspendedSiblings || (workInProgressRootRenderLanes & 4194048) !== workInProgressRootRenderLanes && null !== suspenseHandlerStackCursor.current || (workInProgressRootIsPrerendering = !0);
		0 === (workInProgressRootSkippedLanes & 0x7ffffff) && 0 === (workInProgressRootInterleavedUpdatedLanes & 0x7ffffff) || null === workInProgressRoot || markRootSuspended(workInProgressRoot, workInProgressRootRenderLanes, workInProgressDeferredLane, !1);
	}
	function renderRootSync(root, lanes, shouldYieldForPrerendering) {
		var prevExecutionContext = executionContext;
		executionContext |= 2;
		var prevDispatcher = pushDispatcher(), prevAsyncDispatcher = pushAsyncDispatcher();
		if (workInProgressRoot !== root || workInProgressRootRenderLanes !== lanes) workInProgressTransitions = null, prepareFreshStack(root, lanes);
		lanes = !1;
		var exitStatus = workInProgressRootExitStatus;
		a: do
			try {
				if (0 !== workInProgressSuspendedReason && null !== workInProgress) {
					var unitOfWork = workInProgress, thrownValue = workInProgressThrownValue;
					switch (workInProgressSuspendedReason) {
						case 8:
							resetWorkInProgressStack();
							exitStatus = 6;
							break a;
						case 3:
						case 2:
						case 9:
						case 6:
							null === suspenseHandlerStackCursor.current && (lanes = !0);
							var reason = workInProgressSuspendedReason;
							workInProgressSuspendedReason = 0;
							workInProgressThrownValue = null;
							throwAndUnwindWorkLoop(root, unitOfWork, thrownValue, reason);
							if (shouldYieldForPrerendering && workInProgressRootIsPrerendering) {
								exitStatus = 0;
								break a;
							}
							break;
						default: reason = workInProgressSuspendedReason, workInProgressSuspendedReason = 0, workInProgressThrownValue = null, throwAndUnwindWorkLoop(root, unitOfWork, thrownValue, reason);
					}
				}
				workLoopSync();
				exitStatus = workInProgressRootExitStatus;
				break;
			} catch (thrownValue$184) {
				handleThrow(root, thrownValue$184);
			}
		while (1);
		lanes && root.shellSuspendCounter++;
		lastContextDependency = currentlyRenderingFiber$1 = null;
		executionContext = prevExecutionContext;
		ReactSharedInternals.H = prevDispatcher;
		ReactSharedInternals.A = prevAsyncDispatcher;
		null === workInProgress && (workInProgressRoot = null, workInProgressRootRenderLanes = 0, finishQueueingConcurrentUpdates());
		return exitStatus;
	}
	function workLoopSync() {
		for (; null !== workInProgress;) performUnitOfWork(workInProgress);
	}
	function renderRootConcurrent(root, lanes) {
		var prevExecutionContext = executionContext;
		executionContext |= 2;
		var prevDispatcher = pushDispatcher(), prevAsyncDispatcher = pushAsyncDispatcher();
		workInProgressRoot !== root || workInProgressRootRenderLanes !== lanes ? (workInProgressTransitions = null, workInProgressRootRenderTargetTime = now() + 500, prepareFreshStack(root, lanes)) : workInProgressRootIsPrerendering = checkIfRootIsPrerendering(root, lanes);
		a: do
			try {
				if (0 !== workInProgressSuspendedReason && null !== workInProgress) {
					lanes = workInProgress;
					var thrownValue = workInProgressThrownValue;
					b: switch (workInProgressSuspendedReason) {
						case 1:
							workInProgressSuspendedReason = 0;
							workInProgressThrownValue = null;
							throwAndUnwindWorkLoop(root, lanes, thrownValue, 1);
							break;
						case 2:
						case 9:
							if (isThenableResolved(thrownValue)) {
								workInProgressSuspendedReason = 0;
								workInProgressThrownValue = null;
								replaySuspendedUnitOfWork(lanes);
								break;
							}
							lanes = function() {
								2 !== workInProgressSuspendedReason && 9 !== workInProgressSuspendedReason || workInProgressRoot !== root || (workInProgressSuspendedReason = 7);
								ensureRootIsScheduled(root);
							};
							thrownValue.then(lanes, lanes);
							break a;
						case 3:
							workInProgressSuspendedReason = 7;
							break a;
						case 4:
							workInProgressSuspendedReason = 5;
							break a;
						case 7:
							isThenableResolved(thrownValue) ? (workInProgressSuspendedReason = 0, workInProgressThrownValue = null, replaySuspendedUnitOfWork(lanes)) : (workInProgressSuspendedReason = 0, workInProgressThrownValue = null, throwAndUnwindWorkLoop(root, lanes, thrownValue, 7));
							break;
						case 5:
							var resource = null;
							switch (workInProgress.tag) {
								case 26: resource = workInProgress.memoizedState;
								case 5:
								case 27:
									var hostFiber = workInProgress;
									if (resource ? preloadResource(resource) : hostFiber.stateNode.complete) {
										workInProgressSuspendedReason = 0;
										workInProgressThrownValue = null;
										var sibling = hostFiber.sibling;
										if (null !== sibling) workInProgress = sibling;
										else {
											var returnFiber = hostFiber.return;
											null !== returnFiber ? (workInProgress = returnFiber, completeUnitOfWork(returnFiber)) : workInProgress = null;
										}
										break b;
									}
							}
							workInProgressSuspendedReason = 0;
							workInProgressThrownValue = null;
							throwAndUnwindWorkLoop(root, lanes, thrownValue, 5);
							break;
						case 6:
							workInProgressSuspendedReason = 0;
							workInProgressThrownValue = null;
							throwAndUnwindWorkLoop(root, lanes, thrownValue, 6);
							break;
						case 8:
							resetWorkInProgressStack();
							workInProgressRootExitStatus = 6;
							break a;
						default: throw Error(formatProdErrorMessage(462));
					}
				}
				workLoopConcurrentByScheduler();
				break;
			} catch (thrownValue$186) {
				handleThrow(root, thrownValue$186);
			}
		while (1);
		lastContextDependency = currentlyRenderingFiber$1 = null;
		ReactSharedInternals.H = prevDispatcher;
		ReactSharedInternals.A = prevAsyncDispatcher;
		executionContext = prevExecutionContext;
		if (null !== workInProgress) return 0;
		workInProgressRoot = null;
		workInProgressRootRenderLanes = 0;
		finishQueueingConcurrentUpdates();
		return workInProgressRootExitStatus;
	}
	function workLoopConcurrentByScheduler() {
		for (; null !== workInProgress && !shouldYield();) performUnitOfWork(workInProgress);
	}
	function performUnitOfWork(unitOfWork) {
		var next = beginWork(unitOfWork.alternate, unitOfWork, entangledRenderLanes);
		unitOfWork.memoizedProps = unitOfWork.pendingProps;
		null === next ? completeUnitOfWork(unitOfWork) : workInProgress = next;
	}
	function replaySuspendedUnitOfWork(unitOfWork) {
		var next = unitOfWork;
		var current = next.alternate;
		switch (next.tag) {
			case 15:
			case 0:
				next = replayFunctionComponent(current, next, next.pendingProps, next.type, void 0, workInProgressRootRenderLanes);
				break;
			case 11:
				next = replayFunctionComponent(current, next, next.pendingProps, next.type.render, next.ref, workInProgressRootRenderLanes);
				break;
			case 5:
				resetHooksOnUnwind(next);
				var fiber = next;
				fiber === hydrationParentFiber && (isHydrating ? (popToNextHostParent(fiber), 5 === fiber.tag && null != fiber.stateNode && (nextHydratableInstance = fiber.stateNode)) : (popToNextHostParent(fiber), isHydrating = !0));
			default: unwindInterruptedWork(current, next), next = workInProgress = resetWorkInProgress(next, entangledRenderLanes), next = beginWork(current, next, entangledRenderLanes);
		}
		unitOfWork.memoizedProps = unitOfWork.pendingProps;
		null === next ? completeUnitOfWork(unitOfWork) : workInProgress = next;
	}
	function throwAndUnwindWorkLoop(root, unitOfWork, thrownValue, suspendedReason) {
		lastContextDependency = currentlyRenderingFiber$1 = null;
		resetHooksOnUnwind(unitOfWork);
		thenableState$1 = null;
		thenableIndexCounter$1 = 0;
		var returnFiber = unitOfWork.return;
		try {
			if (throwException(root, returnFiber, unitOfWork, thrownValue, workInProgressRootRenderLanes)) {
				workInProgressRootExitStatus = 1;
				logUncaughtError(root, createCapturedValueAtFiber(thrownValue, root.current));
				workInProgress = null;
				return;
			}
		} catch (error) {
			if (null !== returnFiber) throw workInProgress = returnFiber, error;
			workInProgressRootExitStatus = 1;
			logUncaughtError(root, createCapturedValueAtFiber(thrownValue, root.current));
			workInProgress = null;
			return;
		}
		if (unitOfWork.flags & 32768) {
			if (isHydrating || 1 === suspendedReason) root = !0;
			else if (workInProgressRootIsPrerendering || 0 !== (workInProgressRootRenderLanes & 536870912)) root = !1;
			else if (workInProgressRootDidSkipSuspendedSiblings = root = !0, 2 === suspendedReason || 9 === suspendedReason || 3 === suspendedReason || 6 === suspendedReason) suspendedReason = suspenseHandlerStackCursor.current, null !== suspendedReason && 13 === suspendedReason.tag && (suspendedReason.flags |= 16384);
			unwindUnitOfWork(unitOfWork, root);
		} else completeUnitOfWork(unitOfWork);
	}
	function completeUnitOfWork(unitOfWork) {
		var completedWork = unitOfWork;
		do {
			if (0 !== (completedWork.flags & 32768)) {
				unwindUnitOfWork(completedWork, workInProgressRootDidSkipSuspendedSiblings);
				return;
			}
			unitOfWork = completedWork.return;
			var next = completeWork(completedWork.alternate, completedWork, entangledRenderLanes);
			if (null !== next) {
				workInProgress = next;
				return;
			}
			completedWork = completedWork.sibling;
			if (null !== completedWork) {
				workInProgress = completedWork;
				return;
			}
			workInProgress = completedWork = unitOfWork;
		} while (null !== completedWork);
		0 === workInProgressRootExitStatus && (workInProgressRootExitStatus = 5);
	}
	function unwindUnitOfWork(unitOfWork, skipSiblings) {
		do {
			var next = unwindWork(unitOfWork.alternate, unitOfWork);
			if (null !== next) {
				next.flags &= 32767;
				workInProgress = next;
				return;
			}
			next = unitOfWork.return;
			null !== next && (next.flags |= 32768, next.subtreeFlags = 0, next.deletions = null);
			if (!skipSiblings && (unitOfWork = unitOfWork.sibling, null !== unitOfWork)) {
				workInProgress = unitOfWork;
				return;
			}
			workInProgress = unitOfWork = next;
		} while (null !== unitOfWork);
		workInProgressRootExitStatus = 6;
		workInProgress = null;
	}
	function completeRoot(root, finishedWork, lanes, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedState) {
		root.cancelPendingCommit = null;
		do
			flushPendingEffects();
		while (0 !== pendingEffectsStatus);
		if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(327));
		if (null !== finishedWork) {
			if (finishedWork === root.current) throw Error(formatProdErrorMessage(177));
			root === workInProgressRoot && (workInProgress = workInProgressRoot = null, workInProgressRootRenderLanes = 0);
			pendingFinishedWork = finishedWork;
			pendingEffectsRoot = root;
			pendingEffectsLanes = lanes;
			pendingPassiveTransitions = transitions;
			pendingRecoverableErrors = recoverableErrors;
			commitRoot(root, finishedWork, lanes, spawnedLane, updatedLanes, suspendedRetryLanes, suspendedState);
		}
	}
	function commitRoot(root, finishedWork, lanes, spawnedLane, updatedLanes, suspendedRetryLanes, suspendedState) {
		var remainingLanes = finishedWork.lanes | finishedWork.childLanes;
		pendingEffectsRemainingLanes = remainingLanes;
		remainingLanes |= concurrentlyUpdatedLanes;
		markRootFinished(root, lanes, remainingLanes, spawnedLane, updatedLanes, suspendedRetryLanes);
		pendingViewTransitionEvents = null;
		(lanes & 335544064) === lanes ? (pendingTransitionTypes = claimQueuedTransitionTypes(root), spawnedLane = 10262) : (pendingTransitionTypes = null, spawnedLane = 10256);
		0 !== (finishedWork.subtreeFlags & spawnedLane) || 0 !== (finishedWork.flags & spawnedLane) ? (root.callbackNode = null, root.callbackPriority = 0, scheduleCallback$1(NormalPriority$1, function() {
			flushPassiveEffects();
			return null;
		})) : (root.callbackNode = null, root.callbackPriority = 0);
		shouldStartViewTransition = !1;
		spawnedLane = 0 !== (finishedWork.flags & 13878);
		if (0 !== (finishedWork.subtreeFlags & 13878) || spawnedLane) {
			spawnedLane = ReactSharedInternals.T;
			ReactSharedInternals.T = null;
			updatedLanes = ReactDOMSharedInternals.p;
			ReactDOMSharedInternals.p = 2;
			suspendedRetryLanes = executionContext;
			executionContext |= 4;
			try {
				commitBeforeMutationEffects(root, finishedWork, lanes);
			} finally {
				executionContext = suspendedRetryLanes, ReactDOMSharedInternals.p = updatedLanes, ReactSharedInternals.T = spawnedLane;
			}
		}
		pendingEffectsStatus = 1;
		shouldStartViewTransition ? pendingViewTransition = startViewTransition(suspendedState, root.containerInfo, pendingTransitionTypes, flushMutationEffects, flushLayoutEffects, flushAfterMutationEffects, flushSpawnedWork, flushPassiveEffects, reportViewTransitionError, null, null) : (flushMutationEffects(), flushLayoutEffects(), flushSpawnedWork());
	}
	function reportViewTransitionError(error) {
		if (0 !== pendingEffectsStatus) (0, pendingEffectsRoot.onRecoverableError)(error, { componentStack: null });
	}
	function flushAfterMutationEffects() {
		3 === pendingEffectsStatus && (pendingEffectsStatus = 0, commitAfterMutationEffectsOnFiber(pendingFinishedWork, pendingEffectsRoot), pendingEffectsStatus = 4);
	}
	function flushMutationEffects() {
		if (1 === pendingEffectsStatus) {
			pendingEffectsStatus = 0;
			var root = pendingEffectsRoot, finishedWork = pendingFinishedWork, lanes = pendingEffectsLanes, rootMutationHasEffect = 0 !== (finishedWork.flags & 13878);
			if (0 !== (finishedWork.subtreeFlags & 13878) || rootMutationHasEffect) {
				rootMutationHasEffect = ReactSharedInternals.T;
				ReactSharedInternals.T = null;
				var previousPriority = ReactDOMSharedInternals.p;
				ReactDOMSharedInternals.p = 2;
				var prevExecutionContext = executionContext;
				executionContext |= 4;
				try {
					inUpdateViewTransition = rootViewTransitionAffected = !1;
					commitMutationEffectsOnFiber(finishedWork, root, lanes);
					lanes = selectionInformation;
					var curFocusedElem = getActiveElementDeep(root.containerInfo), priorFocusedElem = lanes.focusedElem, priorSelectionRange = lanes.selectionRange;
					if (curFocusedElem !== priorFocusedElem && priorFocusedElem && priorFocusedElem.ownerDocument && containsNode(priorFocusedElem.ownerDocument.documentElement, priorFocusedElem)) {
						if (null !== priorSelectionRange && hasSelectionCapabilities(priorFocusedElem)) {
							var start = priorSelectionRange.start, end = priorSelectionRange.end;
							void 0 === end && (end = start);
							if ("selectionStart" in priorFocusedElem) priorFocusedElem.selectionStart = start, priorFocusedElem.selectionEnd = Math.min(end, priorFocusedElem.value.length);
							else {
								var doc = priorFocusedElem.ownerDocument || document, win = doc && doc.defaultView || window;
								if (win.getSelection) {
									var selection = win.getSelection(), length = priorFocusedElem.textContent.length, start$jscomp$0 = Math.min(priorSelectionRange.start, length), end$jscomp$0 = void 0 === priorSelectionRange.end ? start$jscomp$0 : Math.min(priorSelectionRange.end, length);
									!selection.extend && start$jscomp$0 > end$jscomp$0 && (curFocusedElem = end$jscomp$0, end$jscomp$0 = start$jscomp$0, start$jscomp$0 = curFocusedElem);
									var startMarker = getNodeForCharacterOffset(priorFocusedElem, start$jscomp$0), endMarker = getNodeForCharacterOffset(priorFocusedElem, end$jscomp$0);
									if (startMarker && endMarker && (1 !== selection.rangeCount || selection.anchorNode !== startMarker.node || selection.anchorOffset !== startMarker.offset || selection.focusNode !== endMarker.node || selection.focusOffset !== endMarker.offset)) {
										var range = doc.createRange();
										range.setStart(startMarker.node, startMarker.offset);
										selection.removeAllRanges();
										start$jscomp$0 > end$jscomp$0 ? (selection.addRange(range), selection.extend(endMarker.node, endMarker.offset)) : (range.setEnd(endMarker.node, endMarker.offset), selection.addRange(range));
									}
								}
							}
						}
						doc = [];
						for (selection = priorFocusedElem; selection = selection.parentNode;) 1 === selection.nodeType && doc.push({
							element: selection,
							left: selection.scrollLeft,
							top: selection.scrollTop
						});
						"function" === typeof priorFocusedElem.focus && priorFocusedElem.focus();
						for (priorFocusedElem = 0; priorFocusedElem < doc.length; priorFocusedElem++) {
							var info = doc[priorFocusedElem];
							info.element.scrollLeft = info.left;
							info.element.scrollTop = info.top;
						}
					}
					_enabled = !!eventsEnabled;
					selectionInformation = eventsEnabled = null;
				} finally {
					executionContext = prevExecutionContext, ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = rootMutationHasEffect;
				}
			}
			root.current = finishedWork;
			pendingEffectsStatus = 2;
		}
	}
	function flushLayoutEffects() {
		if (2 === pendingEffectsStatus) {
			pendingEffectsStatus = 0;
			var root = pendingEffectsRoot, finishedWork = pendingFinishedWork, rootHasLayoutEffect = 0 !== (finishedWork.flags & 8772);
			if (0 !== (finishedWork.subtreeFlags & 8772) || rootHasLayoutEffect) {
				rootHasLayoutEffect = ReactSharedInternals.T;
				ReactSharedInternals.T = null;
				var previousPriority = ReactDOMSharedInternals.p;
				ReactDOMSharedInternals.p = 2;
				var prevExecutionContext = executionContext;
				executionContext |= 4;
				try {
					commitLayoutEffectOnFiber(root, finishedWork.alternate, finishedWork);
				} finally {
					executionContext = prevExecutionContext, ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = rootHasLayoutEffect;
				}
			}
			pendingEffectsStatus = 3;
		}
	}
	function flushSpawnedWork() {
		if (4 === pendingEffectsStatus || 3 === pendingEffectsStatus) {
			pendingEffectsStatus = 0;
			var committedViewTransition = pendingViewTransition;
			pendingViewTransition = null;
			requestPaint();
			var root = pendingEffectsRoot, finishedWork = pendingFinishedWork, lanes = pendingEffectsLanes, recoverableErrors = pendingRecoverableErrors, passiveSubtreeMask = (lanes & 335544064) === lanes ? 10262 : 10256;
			0 !== (finishedWork.subtreeFlags & passiveSubtreeMask) || 0 !== (finishedWork.flags & passiveSubtreeMask) ? pendingEffectsStatus = 5 : (pendingEffectsStatus = 0, pendingFinishedWork = pendingEffectsRoot = null, releaseRootPooledCache(root, root.pendingLanes));
			passiveSubtreeMask = root.pendingLanes;
			0 === passiveSubtreeMask && (legacyErrorBoundariesThatAlreadyFailed = null);
			lanesToEventPriority(lanes);
			finishedWork = finishedWork.stateNode;
			if (injectedHook && "function" === typeof injectedHook.onCommitFiberRoot) try {
				injectedHook.onCommitFiberRoot(rendererID, finishedWork, void 0, 128 === (finishedWork.current.flags & 128));
			} catch (err) {}
			if (null !== recoverableErrors) {
				finishedWork = ReactSharedInternals.T;
				passiveSubtreeMask = ReactDOMSharedInternals.p;
				ReactDOMSharedInternals.p = 2;
				ReactSharedInternals.T = null;
				try {
					for (var onRecoverableError = root.onRecoverableError, i = 0; i < recoverableErrors.length; i++) {
						var recoverableError = recoverableErrors[i];
						onRecoverableError(recoverableError.value, { componentStack: recoverableError.stack });
					}
				} finally {
					ReactSharedInternals.T = finishedWork, ReactDOMSharedInternals.p = passiveSubtreeMask;
				}
			}
			recoverableErrors = pendingViewTransitionEvents;
			onRecoverableError = pendingTransitionTypes;
			pendingTransitionTypes = null;
			if (null !== recoverableErrors && (pendingViewTransitionEvents = null, null === onRecoverableError && (onRecoverableError = []), null !== committedViewTransition)) for (recoverableError = 0; recoverableError < recoverableErrors.length; recoverableError++) finishedWork = (0, recoverableErrors[recoverableError])(onRecoverableError), void 0 !== finishedWork && committedViewTransition.finished.finally(finishedWork);
			0 !== (pendingEffectsLanes & 3) && flushPendingEffects();
			ensureRootIsScheduled(root);
			passiveSubtreeMask = root.pendingLanes;
			0 !== (lanes & 261930) && 0 !== (passiveSubtreeMask & 42) ? root === rootWithNestedUpdates ? nestedUpdateCount++ : (nestedUpdateCount = 0, rootWithNestedUpdates = root) : (nestedUpdateCount = 0, rootWithNestedUpdates = null);
			flushSyncWorkAcrossRoots_impl(0, !1);
		}
	}
	function releaseRootPooledCache(root, remainingLanes) {
		0 === (root.pooledCacheLanes &= remainingLanes) && (remainingLanes = root.pooledCache, null != remainingLanes && (root.pooledCache = null, releaseCache(remainingLanes)));
	}
	function flushPendingEffects() {
		null !== pendingViewTransition && (pendingViewTransition.skipTransition(), pendingViewTransition = null);
		flushMutationEffects();
		flushLayoutEffects();
		flushSpawnedWork();
		return flushPassiveEffects();
	}
	function flushPassiveEffects() {
		if (5 !== pendingEffectsStatus) return !1;
		var root = pendingEffectsRoot, remainingLanes = pendingEffectsRemainingLanes;
		pendingEffectsRemainingLanes = 0;
		var renderPriority = lanesToEventPriority(pendingEffectsLanes), prevTransition = ReactSharedInternals.T, previousPriority = ReactDOMSharedInternals.p;
		try {
			ReactDOMSharedInternals.p = 32 > renderPriority ? 32 : renderPriority;
			ReactSharedInternals.T = null;
			renderPriority = pendingPassiveTransitions;
			pendingPassiveTransitions = null;
			var root$jscomp$0 = pendingEffectsRoot, lanes = pendingEffectsLanes;
			pendingEffectsStatus = 0;
			pendingFinishedWork = pendingEffectsRoot = null;
			pendingEffectsLanes = 0;
			if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(331));
			var prevExecutionContext = executionContext;
			executionContext |= 4;
			commitPassiveUnmountOnFiber(root$jscomp$0.current);
			commitPassiveMountOnFiber(root$jscomp$0, root$jscomp$0.current, lanes, renderPriority);
			executionContext = prevExecutionContext;
			flushSyncWorkAcrossRoots_impl(0, !1);
			if (injectedHook && "function" === typeof injectedHook.onPostCommitFiberRoot) try {
				injectedHook.onPostCommitFiberRoot(rendererID, root$jscomp$0);
			} catch (err) {}
			return !0;
		} finally {
			ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = prevTransition, releaseRootPooledCache(root, remainingLanes);
		}
	}
	function captureCommitPhaseErrorOnRoot(rootFiber, sourceFiber, error) {
		sourceFiber = createCapturedValueAtFiber(error, sourceFiber);
		sourceFiber = createRootErrorUpdate(rootFiber.stateNode, sourceFiber, 2);
		rootFiber = enqueueUpdate(rootFiber, sourceFiber, 2);
		null !== rootFiber && (markRootUpdated$1(rootFiber, 2), ensureRootIsScheduled(rootFiber));
	}
	function captureCommitPhaseError(sourceFiber, nearestMountedAncestor, error) {
		if (3 === sourceFiber.tag) captureCommitPhaseErrorOnRoot(sourceFiber, sourceFiber, error);
		else for (; null !== nearestMountedAncestor;) {
			if (3 === nearestMountedAncestor.tag) {
				captureCommitPhaseErrorOnRoot(nearestMountedAncestor, sourceFiber, error);
				break;
			} else if (1 === nearestMountedAncestor.tag) {
				var instance = nearestMountedAncestor.stateNode;
				if ("function" === typeof nearestMountedAncestor.type.getDerivedStateFromError || "function" === typeof instance.componentDidCatch && (null === legacyErrorBoundariesThatAlreadyFailed || !legacyErrorBoundariesThatAlreadyFailed.has(instance))) {
					sourceFiber = createCapturedValueAtFiber(error, sourceFiber);
					error = createClassErrorUpdate(2);
					instance = enqueueUpdate(nearestMountedAncestor, error, 2);
					null !== instance && (initializeClassErrorUpdate(error, instance, nearestMountedAncestor, sourceFiber), markRootUpdated$1(instance, 2), ensureRootIsScheduled(instance));
					break;
				}
			}
			nearestMountedAncestor = nearestMountedAncestor.return;
		}
	}
	function attachPingListener(root, wakeable, lanes) {
		var pingCache = root.pingCache;
		if (null === pingCache) {
			pingCache = root.pingCache = new PossiblyWeakMap();
			var threadIDs = /* @__PURE__ */ new Set();
			pingCache.set(wakeable, threadIDs);
		} else threadIDs = pingCache.get(wakeable), void 0 === threadIDs && (threadIDs = /* @__PURE__ */ new Set(), pingCache.set(wakeable, threadIDs));
		threadIDs.has(lanes) || (workInProgressRootDidAttachPingListener = !0, threadIDs.add(lanes), root = pingSuspendedRoot.bind(null, root, wakeable, lanes), wakeable.then(root, root));
	}
	function pingSuspendedRoot(root, wakeable, pingedLanes) {
		var pingCache = root.pingCache;
		null !== pingCache && pingCache.delete(wakeable);
		root.pingedLanes |= root.suspendedLanes & pingedLanes;
		root.warmLanes &= ~pingedLanes;
		workInProgressRoot === root && (workInProgressRootRenderLanes & pingedLanes) === pingedLanes && (4 === workInProgressRootExitStatus || 3 === workInProgressRootExitStatus && (workInProgressRootRenderLanes & 62914560) === workInProgressRootRenderLanes && 300 > now() - globalMostRecentFallbackTime ? 0 === (executionContext & 2) ? prepareFreshStack(root, 0) : workInProgressRootPingedLanes |= pingedLanes : workInProgressRootPingedLanes |= pingedLanes, workInProgressSuspendedRetryLanes === workInProgressRootRenderLanes && (workInProgressSuspendedRetryLanes = 0));
		ensureRootIsScheduled(root);
	}
	function retryTimedOutBoundary(boundaryFiber, retryLane) {
		0 === retryLane && (retryLane = claimNextRetryLane());
		boundaryFiber = enqueueConcurrentRenderForLane(boundaryFiber, retryLane);
		null !== boundaryFiber && (markRootUpdated$1(boundaryFiber, retryLane), ensureRootIsScheduled(boundaryFiber));
	}
	function retryDehydratedSuspenseBoundary(boundaryFiber) {
		var suspenseState = boundaryFiber.memoizedState, retryLane = 0;
		null !== suspenseState && (retryLane = suspenseState.retryLane);
		retryTimedOutBoundary(boundaryFiber, retryLane);
	}
	function resolveRetryWakeable(boundaryFiber, wakeable) {
		var retryLane = 0;
		switch (boundaryFiber.tag) {
			case 31:
			case 13:
				var retryCache = boundaryFiber.stateNode;
				var suspenseState = boundaryFiber.memoizedState;
				null !== suspenseState && (retryLane = suspenseState.retryLane);
				break;
			case 19:
				retryCache = boundaryFiber.stateNode;
				break;
			case 22:
				retryCache = boundaryFiber.stateNode._retryCache;
				break;
			default: throw Error(formatProdErrorMessage(314));
		}
		null !== retryCache && retryCache.delete(wakeable);
		retryTimedOutBoundary(boundaryFiber, retryLane);
	}
	function scheduleCallback$1(priorityLevel, callback) {
		return scheduleCallback$3(priorityLevel, callback);
	}
	var firstScheduledRoot = null, lastScheduledRoot = null, didScheduleMicrotask = !1, mightHavePendingSyncWork = !1, isFlushingWork = !1, currentEventTransitionLane = 0;
	function ensureRootIsScheduled(root) {
		root !== lastScheduledRoot && null === root.next && (null === lastScheduledRoot ? firstScheduledRoot = lastScheduledRoot = root : lastScheduledRoot = lastScheduledRoot.next = root);
		mightHavePendingSyncWork = !0;
		didScheduleMicrotask || (didScheduleMicrotask = !0, scheduleImmediateRootScheduleTask());
	}
	function flushSyncWorkAcrossRoots_impl(syncTransitionLanes, onlyLegacy) {
		if (!isFlushingWork && mightHavePendingSyncWork) {
			isFlushingWork = !0;
			do {
				var didPerformSomeWork = !1;
				for (var root$190 = firstScheduledRoot; null !== root$190;) {
					if (!onlyLegacy) if (0 !== syncTransitionLanes) {
						var pendingLanes = root$190.pendingLanes;
						if (0 === pendingLanes) var JSCompiler_inline_result = 0;
						else {
							var suspendedLanes = root$190.suspendedLanes, pingedLanes = root$190.pingedLanes;
							JSCompiler_inline_result = (1 << 31 - clz32(42 | syncTransitionLanes) + 1) - 1;
							JSCompiler_inline_result &= pendingLanes & ~(suspendedLanes & ~pingedLanes);
							JSCompiler_inline_result = JSCompiler_inline_result & 0xc000095 ? JSCompiler_inline_result & 0xc000095 | 1 : JSCompiler_inline_result ? JSCompiler_inline_result | 2 : 0;
						}
						0 !== JSCompiler_inline_result && (didPerformSomeWork = !0, performSyncWorkOnRoot(root$190, JSCompiler_inline_result));
					} else JSCompiler_inline_result = workInProgressRootRenderLanes, JSCompiler_inline_result = getNextLanes(root$190, root$190 === workInProgressRoot ? JSCompiler_inline_result : 0, null !== root$190.cancelPendingCommit || -1 !== root$190.timeoutHandle), 0 === (JSCompiler_inline_result & 3) || checkIfRootIsPrerendering(root$190, JSCompiler_inline_result) || (didPerformSomeWork = !0, performSyncWorkOnRoot(root$190, JSCompiler_inline_result));
					root$190 = root$190.next;
				}
			} while (didPerformSomeWork);
			isFlushingWork = !1;
		}
	}
	function processRootScheduleInImmediateTask() {
		processRootScheduleInMicrotask();
	}
	function processRootScheduleInMicrotask() {
		mightHavePendingSyncWork = didScheduleMicrotask = !1;
		var syncTransitionLanes = 0;
		0 !== currentEventTransitionLane && shouldAttemptEagerTransition() && (syncTransitionLanes = currentEventTransitionLane);
		for (var currentTime = now(), prev = null, root = firstScheduledRoot; null !== root;) {
			var next = root.next, nextLanes = scheduleTaskForRootDuringMicrotask(root, currentTime);
			if (0 === nextLanes) root.next = null, null === prev ? firstScheduledRoot = next : prev.next = next, null === next && (lastScheduledRoot = prev);
			else if (prev = root, 0 !== syncTransitionLanes || 0 !== (nextLanes & 3)) mightHavePendingSyncWork = !0;
			root = next;
		}
		0 !== pendingEffectsStatus && 5 !== pendingEffectsStatus || flushSyncWorkAcrossRoots_impl(syncTransitionLanes, !1);
		0 !== currentEventTransitionLane && (currentEventTransitionLane = 0);
	}
	function scheduleTaskForRootDuringMicrotask(root, currentTime) {
		for (var suspendedLanes = root.suspendedLanes, pingedLanes = root.pingedLanes, expirationTimes = root.expirationTimes, lanes = root.pendingLanes & -62914561; 0 < lanes;) {
			var index$5 = 31 - clz32(lanes), lane = 1 << index$5, expirationTime = expirationTimes[index$5];
			if (-1 === expirationTime) {
				if (0 === (lane & suspendedLanes) || 0 !== (lane & pingedLanes)) expirationTimes[index$5] = computeExpirationTime(lane, currentTime);
			} else expirationTime <= currentTime && (root.expiredLanes |= lane);
			lanes &= ~lane;
		}
		currentTime = workInProgressRoot;
		suspendedLanes = workInProgressRootRenderLanes;
		suspendedLanes = getNextLanes(root, root === currentTime ? suspendedLanes : 0, null !== root.cancelPendingCommit || -1 !== root.timeoutHandle);
		pingedLanes = root.callbackNode;
		if (0 === suspendedLanes || root === currentTime && (2 === workInProgressSuspendedReason || 9 === workInProgressSuspendedReason) || null !== root.cancelPendingCommit) return null !== pingedLanes && null !== pingedLanes && cancelCallback$1(pingedLanes), root.callbackNode = null, root.callbackPriority = 0;
		if (0 === (suspendedLanes & 3) || checkIfRootIsPrerendering(root, suspendedLanes)) {
			currentTime = suspendedLanes & -suspendedLanes;
			if (currentTime === root.callbackPriority) return currentTime;
			null !== pingedLanes && cancelCallback$1(pingedLanes);
			switch (lanesToEventPriority(suspendedLanes)) {
				case 2:
				case 8:
					suspendedLanes = UserBlockingPriority;
					break;
				case 32:
					suspendedLanes = NormalPriority$1;
					break;
				case 268435456:
					suspendedLanes = IdlePriority;
					break;
				default: suspendedLanes = NormalPriority$1;
			}
			pingedLanes = performWorkOnRootViaSchedulerTask.bind(null, root);
			suspendedLanes = scheduleCallback$3(suspendedLanes, pingedLanes);
			root.callbackPriority = currentTime;
			root.callbackNode = suspendedLanes;
			return currentTime;
		}
		null !== pingedLanes && null !== pingedLanes && cancelCallback$1(pingedLanes);
		root.callbackPriority = 2;
		root.callbackNode = null;
		return 2;
	}
	function performWorkOnRootViaSchedulerTask(root, didTimeout) {
		if (0 !== pendingEffectsStatus && 5 !== pendingEffectsStatus) return root.callbackNode = null, root.callbackPriority = 0, null;
		var originalCallbackNode = root.callbackNode;
		if (flushPendingEffects() && root.callbackNode !== originalCallbackNode) return null;
		var workInProgressRootRenderLanes$jscomp$0 = workInProgressRootRenderLanes;
		workInProgressRootRenderLanes$jscomp$0 = getNextLanes(root, root === workInProgressRoot ? workInProgressRootRenderLanes$jscomp$0 : 0, null !== root.cancelPendingCommit || -1 !== root.timeoutHandle);
		if (0 === workInProgressRootRenderLanes$jscomp$0) return null;
		performWorkOnRoot(root, workInProgressRootRenderLanes$jscomp$0, didTimeout);
		scheduleTaskForRootDuringMicrotask(root, now());
		return null != root.callbackNode && root.callbackNode === originalCallbackNode ? performWorkOnRootViaSchedulerTask.bind(null, root) : null;
	}
	function performSyncWorkOnRoot(root, lanes) {
		if (flushPendingEffects()) return null;
		performWorkOnRoot(root, lanes, !0);
	}
	function scheduleImmediateRootScheduleTask() {
		scheduleMicrotask(function() {
			0 !== (executionContext & 6) ? scheduleCallback$3(ImmediatePriority, processRootScheduleInImmediateTask) : processRootScheduleInMicrotask();
		});
	}
	function requestTransitionLane() {
		if (0 === currentEventTransitionLane) {
			var actionScopeLane = currentEntangledLane;
			0 === actionScopeLane && (actionScopeLane = nextTransitionUpdateLane, nextTransitionUpdateLane <<= 1, 0 === (nextTransitionUpdateLane & 261888) && (nextTransitionUpdateLane = 256));
			currentEventTransitionLane = actionScopeLane;
		}
		return currentEventTransitionLane;
	}
	function coerceFormActionProp(actionProp) {
		return null == actionProp || "symbol" === typeof actionProp || "boolean" === typeof actionProp ? null : "function" === typeof actionProp ? actionProp : sanitizeURL(actionProp);
	}
	function extractEvents$1(dispatchQueue, domEventName, maybeTargetInst, nativeEvent, nativeEventTarget) {
		if ("submit" === domEventName && maybeTargetInst && maybeTargetInst.stateNode === nativeEventTarget) {
			var action = coerceFormActionProp((nativeEventTarget[internalPropsKey] || null).action), submitter = nativeEvent.submitter;
			submitter && (domEventName = (domEventName = submitter[internalPropsKey] || null) ? coerceFormActionProp(domEventName.formAction) : submitter.getAttribute("formAction"), null !== domEventName && (action = domEventName, submitter = null));
			var event = new SyntheticEvent("action", "action", null, nativeEvent, nativeEventTarget);
			dispatchQueue.push({
				event,
				listeners: [{
					instance: null,
					listener: function() {
						if (nativeEvent.defaultPrevented) {
							if (0 !== currentEventTransitionLane) {
								var formData = new FormData(nativeEventTarget, submitter);
								startHostTransition(maybeTargetInst, {
									pending: !0,
									data: formData,
									method: nativeEventTarget.method,
									action
								}, null, formData);
							}
						} else "function" === typeof action && (event.preventDefault(), formData = new FormData(nativeEventTarget, submitter), startHostTransition(maybeTargetInst, {
							pending: !0,
							data: formData,
							method: nativeEventTarget.method,
							action
						}, action, formData));
					},
					currentTarget: nativeEventTarget
				}]
			});
		}
	}
	for (var i$jscomp$inline_1667 = 0; i$jscomp$inline_1667 < simpleEventPluginEvents.length; i$jscomp$inline_1667++) {
		var eventName$jscomp$inline_1668 = simpleEventPluginEvents[i$jscomp$inline_1667];
		registerSimpleEvent(eventName$jscomp$inline_1668.toLowerCase(), "on" + (eventName$jscomp$inline_1668[0].toUpperCase() + eventName$jscomp$inline_1668.slice(1)));
	}
	registerSimpleEvent(ANIMATION_END, "onAnimationEnd");
	registerSimpleEvent(ANIMATION_ITERATION, "onAnimationIteration");
	registerSimpleEvent(ANIMATION_START, "onAnimationStart");
	registerSimpleEvent("dblclick", "onDoubleClick");
	registerSimpleEvent("focusin", "onFocus");
	registerSimpleEvent("focusout", "onBlur");
	registerSimpleEvent(TRANSITION_RUN, "onTransitionRun");
	registerSimpleEvent(TRANSITION_START, "onTransitionStart");
	registerSimpleEvent(TRANSITION_CANCEL, "onTransitionCancel");
	registerSimpleEvent(TRANSITION_END, "onTransitionEnd");
	registerDirectEvent("onMouseEnter", ["mouseout", "mouseover"]);
	registerDirectEvent("onMouseLeave", ["mouseout", "mouseover"]);
	registerDirectEvent("onPointerEnter", ["pointerout", "pointerover"]);
	registerDirectEvent("onPointerLeave", ["pointerout", "pointerover"]);
	registerTwoPhaseEvent("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" "));
	registerTwoPhaseEvent("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));
	registerTwoPhaseEvent("onBeforeInput", [
		"compositionend",
		"keypress",
		"textInput",
		"paste"
	]);
	registerTwoPhaseEvent("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" "));
	registerTwoPhaseEvent("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" "));
	registerTwoPhaseEvent("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
	var mediaEventTypes = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "), nonDelegatedEvents = new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(mediaEventTypes));
	function processDispatchQueue(dispatchQueue, eventSystemFlags) {
		eventSystemFlags = 0 !== (eventSystemFlags & 4);
		for (var i = 0; i < dispatchQueue.length; i++) {
			var _dispatchQueue$i = dispatchQueue[i], event = _dispatchQueue$i.event;
			_dispatchQueue$i = _dispatchQueue$i.listeners;
			a: {
				var previousInstance = void 0;
				if (eventSystemFlags) for (var i$jscomp$0 = _dispatchQueue$i.length - 1; 0 <= i$jscomp$0; i$jscomp$0--) {
					var _dispatchListeners$i = _dispatchQueue$i[i$jscomp$0], instance = _dispatchListeners$i.instance, currentTarget = _dispatchListeners$i.currentTarget;
					_dispatchListeners$i = _dispatchListeners$i.listener;
					if (instance !== previousInstance && event.isPropagationStopped()) break a;
					previousInstance = _dispatchListeners$i;
					event.currentTarget = currentTarget;
					try {
						previousInstance(event);
					} catch (error) {
						reportGlobalError(error);
					}
					event.currentTarget = null;
					previousInstance = instance;
				}
				else for (i$jscomp$0 = 0; i$jscomp$0 < _dispatchQueue$i.length; i$jscomp$0++) {
					_dispatchListeners$i = _dispatchQueue$i[i$jscomp$0];
					instance = _dispatchListeners$i.instance;
					currentTarget = _dispatchListeners$i.currentTarget;
					_dispatchListeners$i = _dispatchListeners$i.listener;
					if (instance !== previousInstance && event.isPropagationStopped()) break a;
					previousInstance = _dispatchListeners$i;
					event.currentTarget = currentTarget;
					try {
						previousInstance(event);
					} catch (error) {
						reportGlobalError(error);
					}
					event.currentTarget = null;
					previousInstance = instance;
				}
			}
		}
	}
	function listenToNonDelegatedEvent(domEventName, targetElement) {
		var JSCompiler_inline_result = targetElement[internalEventHandlersKey];
		void 0 === JSCompiler_inline_result && (JSCompiler_inline_result = targetElement[internalEventHandlersKey] = /* @__PURE__ */ new Set());
		var listenerSetKey = domEventName + "__bubble";
		JSCompiler_inline_result.has(listenerSetKey) || (addTrappedEventListener(targetElement, domEventName, 2, !1), JSCompiler_inline_result.add(listenerSetKey));
	}
	function listenToNativeEvent(domEventName, isCapturePhaseListener, target) {
		var eventSystemFlags = 0;
		isCapturePhaseListener && (eventSystemFlags |= 4);
		addTrappedEventListener(target, domEventName, eventSystemFlags, isCapturePhaseListener);
	}
	var listeningMarker = "_reactListening" + Math.random().toString(36).slice(2);
	function listenToAllSupportedEvents(rootContainerElement) {
		if (!rootContainerElement[listeningMarker]) {
			rootContainerElement[listeningMarker] = !0;
			allNativeEvents.forEach(function(domEventName) {
				"selectionchange" !== domEventName && (nonDelegatedEvents.has(domEventName) || listenToNativeEvent(domEventName, !1, rootContainerElement), listenToNativeEvent(domEventName, !0, rootContainerElement));
			});
			var ownerDocument = 9 === rootContainerElement.nodeType ? rootContainerElement : rootContainerElement.ownerDocument;
			null === ownerDocument || ownerDocument[listeningMarker] || (ownerDocument[listeningMarker] = !0, listenToNativeEvent("selectionchange", !1, ownerDocument));
		}
	}
	function addTrappedEventListener(targetContainer, domEventName, eventSystemFlags, isCapturePhaseListener) {
		switch (getEventPriority(domEventName)) {
			case 2:
				var listenerWrapper = dispatchDiscreteEvent;
				break;
			case 8:
				listenerWrapper = dispatchContinuousEvent;
				break;
			default: listenerWrapper = dispatchEvent;
		}
		eventSystemFlags = listenerWrapper.bind(null, domEventName, eventSystemFlags, targetContainer);
		listenerWrapper = void 0;
		!passiveBrowserEventsSupported || "touchstart" !== domEventName && "touchmove" !== domEventName && "wheel" !== domEventName || (listenerWrapper = !0);
		isCapturePhaseListener ? void 0 !== listenerWrapper ? targetContainer.addEventListener(domEventName, eventSystemFlags, {
			capture: !0,
			passive: listenerWrapper
		}) : targetContainer.addEventListener(domEventName, eventSystemFlags, !0) : void 0 !== listenerWrapper ? targetContainer.addEventListener(domEventName, eventSystemFlags, { passive: listenerWrapper }) : targetContainer.addEventListener(domEventName, eventSystemFlags, !1);
	}
	function dispatchEventForPluginEventSystem(domEventName, eventSystemFlags, nativeEvent, targetInst$jscomp$0, targetContainer) {
		var ancestorInst = targetInst$jscomp$0;
		if (0 === (eventSystemFlags & 1) && 0 === (eventSystemFlags & 2) && null !== targetInst$jscomp$0) a: for (;;) {
			if (null === targetInst$jscomp$0) return;
			var nodeTag = targetInst$jscomp$0.tag;
			if (3 === nodeTag || 4 === nodeTag) {
				var container = targetInst$jscomp$0.stateNode.containerInfo;
				if (container === targetContainer) break;
				if (4 === nodeTag) for (nodeTag = targetInst$jscomp$0.return; null !== nodeTag;) {
					var grandTag = nodeTag.tag;
					if ((3 === grandTag || 4 === grandTag) && nodeTag.stateNode.containerInfo === targetContainer) return;
					nodeTag = nodeTag.return;
				}
				for (; null !== container;) {
					nodeTag = getClosestInstanceFromNode(container);
					if (null === nodeTag) return;
					grandTag = nodeTag.tag;
					if (5 === grandTag || 6 === grandTag || 26 === grandTag || 27 === grandTag) {
						targetInst$jscomp$0 = ancestorInst = nodeTag;
						continue a;
					}
					container = container.parentNode;
				}
			}
			targetInst$jscomp$0 = targetInst$jscomp$0.return;
		}
		batchedUpdates$1(function() {
			var targetInst = ancestorInst, nativeEventTarget = getEventTarget(nativeEvent), dispatchQueue = [];
			a: {
				var reactName = topLevelEventsToReactNames.get(domEventName);
				if (void 0 !== reactName) {
					var SyntheticEventCtor = SyntheticEvent, reactEventType = domEventName;
					switch (domEventName) {
						case "keypress": if (0 === getEventCharCode(nativeEvent)) break a;
						case "keydown":
						case "keyup":
							SyntheticEventCtor = SyntheticKeyboardEvent;
							break;
						case "focusin":
							reactEventType = "focus";
							SyntheticEventCtor = SyntheticFocusEvent;
							break;
						case "focusout":
							reactEventType = "blur";
							SyntheticEventCtor = SyntheticFocusEvent;
							break;
						case "beforeblur":
						case "afterblur":
							SyntheticEventCtor = SyntheticFocusEvent;
							break;
						case "click": if (2 === nativeEvent.button) break a;
						case "auxclick":
						case "dblclick":
						case "mousedown":
						case "mousemove":
						case "mouseup":
						case "mouseout":
						case "mouseover":
						case "contextmenu":
							SyntheticEventCtor = SyntheticMouseEvent;
							break;
						case "drag":
						case "dragend":
						case "dragenter":
						case "dragexit":
						case "dragleave":
						case "dragover":
						case "dragstart":
						case "drop":
							SyntheticEventCtor = SyntheticDragEvent;
							break;
						case "touchcancel":
						case "touchend":
						case "touchmove":
						case "touchstart":
							SyntheticEventCtor = SyntheticTouchEvent;
							break;
						case ANIMATION_END:
						case ANIMATION_ITERATION:
						case ANIMATION_START:
							SyntheticEventCtor = SyntheticAnimationEvent;
							break;
						case TRANSITION_END:
							SyntheticEventCtor = SyntheticTransitionEvent;
							break;
						case "scroll":
						case "scrollend":
							SyntheticEventCtor = SyntheticUIEvent;
							break;
						case "wheel":
							SyntheticEventCtor = SyntheticWheelEvent;
							break;
						case "copy":
						case "cut":
						case "paste":
							SyntheticEventCtor = SyntheticClipboardEvent;
							break;
						case "gotpointercapture":
						case "lostpointercapture":
						case "pointercancel":
						case "pointerdown":
						case "pointermove":
						case "pointerout":
						case "pointerover":
						case "pointerup":
							SyntheticEventCtor = SyntheticPointerEvent;
							break;
						case "submit":
							SyntheticEventCtor = SyntheticSubmitEvent;
							break;
						case "toggle":
						case "beforetoggle": SyntheticEventCtor = SyntheticToggleEvent;
					}
					var inCapturePhase = 0 !== (eventSystemFlags & 4), accumulateTargetOnly = !inCapturePhase && ("scroll" === domEventName || "scrollend" === domEventName), reactEventName = inCapturePhase ? null !== reactName ? reactName + "Capture" : null : reactName;
					inCapturePhase = [];
					for (var instance = targetInst, lastHostComponent; null !== instance;) {
						var _instance = instance;
						lastHostComponent = _instance.stateNode;
						_instance = _instance.tag;
						5 !== _instance && 26 !== _instance && 27 !== _instance || null === lastHostComponent || null === reactEventName || (_instance = getListener(instance, reactEventName), null != _instance && inCapturePhase.push(createDispatchListener(instance, _instance, lastHostComponent)));
						if (accumulateTargetOnly) break;
						instance = instance.return;
					}
					0 < inCapturePhase.length && (reactName = new SyntheticEventCtor(reactName, reactEventType, null, nativeEvent, nativeEventTarget), dispatchQueue.push({
						event: reactName,
						listeners: inCapturePhase
					}));
				}
			}
			if (0 === (eventSystemFlags & 7)) {
				a: {
					SyntheticEventCtor = "mouseover" === domEventName || "pointerover" === domEventName;
					reactName = "mouseout" === domEventName || "pointerout" === domEventName;
					if (SyntheticEventCtor && nativeEvent !== currentReplayingEvent && (reactEventType = nativeEvent.relatedTarget || nativeEvent.fromElement) && (getClosestInstanceFromNode(reactEventType) || reactEventType[internalContainerInstanceKey])) break a;
					if (reactName || SyntheticEventCtor) {
						reactEventType = nativeEventTarget.window === nativeEventTarget ? nativeEventTarget : (SyntheticEventCtor = nativeEventTarget.ownerDocument) ? SyntheticEventCtor.defaultView || SyntheticEventCtor.parentWindow : window;
						if (reactName) {
							if (SyntheticEventCtor = nativeEvent.relatedTarget || nativeEvent.toElement, reactName = targetInst, SyntheticEventCtor = SyntheticEventCtor ? getClosestInstanceFromNode(SyntheticEventCtor) : null, null !== SyntheticEventCtor && (accumulateTargetOnly = getNearestMountedFiber(SyntheticEventCtor), inCapturePhase = SyntheticEventCtor.tag, SyntheticEventCtor !== accumulateTargetOnly || 5 !== inCapturePhase && 27 !== inCapturePhase && 6 !== inCapturePhase)) SyntheticEventCtor = null;
						} else reactName = null, SyntheticEventCtor = targetInst;
						if (reactName !== SyntheticEventCtor) {
							inCapturePhase = SyntheticMouseEvent;
							_instance = "onMouseLeave";
							reactEventName = "onMouseEnter";
							instance = "mouse";
							if ("pointerout" === domEventName || "pointerover" === domEventName) inCapturePhase = SyntheticPointerEvent, _instance = "onPointerLeave", reactEventName = "onPointerEnter", instance = "pointer";
							accumulateTargetOnly = null == reactName ? reactEventType : getNodeFromInstance(reactName);
							lastHostComponent = null == SyntheticEventCtor ? reactEventType : getNodeFromInstance(SyntheticEventCtor);
							reactEventType = new inCapturePhase(_instance, instance + "leave", reactName, nativeEvent, nativeEventTarget);
							reactEventType.target = accumulateTargetOnly;
							reactEventType.relatedTarget = lastHostComponent;
							_instance = null;
							getClosestInstanceFromNode(nativeEventTarget) === targetInst && (inCapturePhase = new inCapturePhase(reactEventName, instance + "enter", SyntheticEventCtor, nativeEvent, nativeEventTarget), inCapturePhase.target = lastHostComponent, inCapturePhase.relatedTarget = accumulateTargetOnly, _instance = inCapturePhase);
							accumulateTargetOnly = _instance;
							inCapturePhase = reactName && SyntheticEventCtor ? getLowestCommonAncestor(reactName, SyntheticEventCtor, getParent) : null;
							null !== reactName && accumulateEnterLeaveListenersForEvent(dispatchQueue, reactEventType, reactName, inCapturePhase, !1);
							null !== SyntheticEventCtor && null !== accumulateTargetOnly && accumulateEnterLeaveListenersForEvent(dispatchQueue, accumulateTargetOnly, SyntheticEventCtor, inCapturePhase, !0);
						}
					}
				}
				a: {
					reactName = targetInst ? getNodeFromInstance(targetInst) : window;
					SyntheticEventCtor = reactName.nodeName && reactName.nodeName.toLowerCase();
					if ("select" === SyntheticEventCtor || "input" === SyntheticEventCtor && "file" === reactName.type) var getTargetInstFunc = getTargetInstForChangeEvent;
					else if (isTextInputElement(reactName)) if (isInputEventSupported) getTargetInstFunc = getTargetInstForInputOrChangeEvent;
					else {
						getTargetInstFunc = getTargetInstForInputEventPolyfill;
						var handleEventFunc = handleEventsForInputEventPolyfill;
					}
					else SyntheticEventCtor = reactName.nodeName, !SyntheticEventCtor || "input" !== SyntheticEventCtor.toLowerCase() || "checkbox" !== reactName.type && "radio" !== reactName.type ? targetInst && isCustomElement(targetInst.elementType) && (getTargetInstFunc = getTargetInstForChangeEvent) : getTargetInstFunc = getTargetInstForClickEvent;
					if (getTargetInstFunc && (getTargetInstFunc = getTargetInstFunc(domEventName, targetInst))) {
						createAndAccumulateChangeEvent(dispatchQueue, getTargetInstFunc, nativeEvent, nativeEventTarget);
						break a;
					}
					handleEventFunc && handleEventFunc(domEventName, reactName, targetInst);
				}
				handleEventFunc = targetInst ? getNodeFromInstance(targetInst) : window;
				switch (domEventName) {
					case "focusin":
						if (isTextInputElement(handleEventFunc) || "true" === handleEventFunc.contentEditable) activeElement = handleEventFunc, activeElementInst = targetInst, lastSelection = null;
						break;
					case "focusout":
						lastSelection = activeElementInst = activeElement = null;
						break;
					case "mousedown":
						mouseDown = !0;
						break;
					case "contextmenu":
					case "mouseup":
					case "dragend":
						mouseDown = !1;
						constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget);
						break;
					case "selectionchange": if (skipSelectionChangeEvent) break;
					case "keydown":
					case "keyup": constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget);
				}
				var fallbackData;
				if (canUseCompositionEvent) b: {
					switch (domEventName) {
						case "compositionstart":
							var eventType = "onCompositionStart";
							break b;
						case "compositionend":
							eventType = "onCompositionEnd";
							break b;
						case "compositionupdate":
							eventType = "onCompositionUpdate";
							break b;
					}
					eventType = void 0;
				}
				else isComposing ? isFallbackCompositionEnd(domEventName, nativeEvent) && (eventType = "onCompositionEnd") : "keydown" === domEventName && 229 === nativeEvent.keyCode && (eventType = "onCompositionStart");
				eventType && (useFallbackCompositionData && "ko" !== nativeEvent.locale && (isComposing || "onCompositionStart" !== eventType ? "onCompositionEnd" === eventType && isComposing && (fallbackData = getData()) : (root = nativeEventTarget, startText = "value" in root ? root.value : root.textContent, isComposing = !0)), handleEventFunc = accumulateTwoPhaseListeners(targetInst, eventType), 0 < handleEventFunc.length && (eventType = new SyntheticCompositionEvent(eventType, domEventName, null, nativeEvent, nativeEventTarget), dispatchQueue.push({
					event: eventType,
					listeners: handleEventFunc
				}), fallbackData ? eventType.data = fallbackData : (fallbackData = getDataFromCustomEvent(nativeEvent), null !== fallbackData && (eventType.data = fallbackData))));
				if (fallbackData = canUseTextInputEvent ? getNativeBeforeInputChars(domEventName, nativeEvent) : getFallbackBeforeInputChars(domEventName, nativeEvent)) eventType = accumulateTwoPhaseListeners(targetInst, "onBeforeInput"), 0 < eventType.length && (handleEventFunc = new SyntheticCompositionEvent("onBeforeInput", "beforeinput", null, nativeEvent, nativeEventTarget), dispatchQueue.push({
					event: handleEventFunc,
					listeners: eventType
				}), handleEventFunc.data = fallbackData);
				extractEvents$1(dispatchQueue, domEventName, targetInst, nativeEvent, nativeEventTarget);
			}
			processDispatchQueue(dispatchQueue, eventSystemFlags);
		});
	}
	function createDispatchListener(instance, listener, currentTarget) {
		return {
			instance,
			listener,
			currentTarget
		};
	}
	function accumulateTwoPhaseListeners(targetFiber, reactName) {
		for (var captureName = reactName + "Capture", listeners = []; null !== targetFiber;) {
			var _instance2 = targetFiber, stateNode = _instance2.stateNode;
			_instance2 = _instance2.tag;
			5 !== _instance2 && 26 !== _instance2 && 27 !== _instance2 || null === stateNode || (_instance2 = getListener(targetFiber, captureName), null != _instance2 && listeners.unshift(createDispatchListener(targetFiber, _instance2, stateNode)), _instance2 = getListener(targetFiber, reactName), null != _instance2 && listeners.push(createDispatchListener(targetFiber, _instance2, stateNode)));
			if (3 === targetFiber.tag) return listeners;
			targetFiber = targetFiber.return;
		}
		return [];
	}
	function getParent(inst) {
		if (null === inst) return null;
		do
			inst = inst.return;
		while (inst && 5 !== inst.tag && 27 !== inst.tag);
		return inst ? inst : null;
	}
	function accumulateEnterLeaveListenersForEvent(dispatchQueue, event, target, common, inCapturePhase) {
		for (var registrationName = event._reactName, listeners = []; null !== target && target !== common;) {
			var _instance3 = target, alternate = _instance3.alternate, stateNode = _instance3.stateNode;
			_instance3 = _instance3.tag;
			if (null !== alternate && alternate === common) break;
			5 !== _instance3 && 26 !== _instance3 && 27 !== _instance3 || null === stateNode || (alternate = stateNode, inCapturePhase ? (stateNode = getListener(target, registrationName), null != stateNode && listeners.unshift(createDispatchListener(target, stateNode, alternate))) : inCapturePhase || (stateNode = getListener(target, registrationName), null != stateNode && listeners.push(createDispatchListener(target, stateNode, alternate))));
			target = target.return;
		}
		0 !== listeners.length && dispatchQueue.push({
			event,
			listeners
		});
	}
	var NORMALIZE_NEWLINES_REGEX = /\r\n?/g, NORMALIZE_NULL_AND_REPLACEMENT_REGEX = /\u0000|\uFFFD/g;
	function normalizeMarkupForTextOrAttribute(markup) {
		return ("string" === typeof markup ? markup : "" + markup).replace(NORMALIZE_NEWLINES_REGEX, "\n").replace(NORMALIZE_NULL_AND_REPLACEMENT_REGEX, "");
	}
	function checkForUnmatchedText(serverText, clientText) {
		clientText = normalizeMarkupForTextOrAttribute(clientText);
		return normalizeMarkupForTextOrAttribute(serverText) === clientText ? !0 : !1;
	}
	function setProp(domElement, tag, key, value, props, prevValue) {
		switch (key) {
			case "children":
				if ("string" === typeof value) "body" === tag || "textarea" === tag && "" === value || setTextContent(domElement, value);
				else if ("number" === typeof value || "bigint" === typeof value) "body" !== tag && setTextContent(domElement, "" + value);
				else return;
				break;
			case "className":
				setValueForKnownAttribute(domElement, "class", value);
				break;
			case "tabIndex":
				setValueForKnownAttribute(domElement, "tabindex", value);
				break;
			case "dir":
			case "role":
			case "viewBox":
			case "width":
			case "height":
				setValueForKnownAttribute(domElement, key, value);
				break;
			case "style":
				setValueForStyles(domElement, value, prevValue);
				return;
			case "data": if ("object" !== tag) {
				setValueForKnownAttribute(domElement, "data", value);
				break;
			}
			case "src":
			case "href":
				if ("" === value && ("a" !== tag || "href" !== key)) {
					domElement.removeAttribute(key);
					break;
				}
				if (null == value || "function" === typeof value || "symbol" === typeof value || "boolean" === typeof value) {
					domElement.removeAttribute(key);
					break;
				}
				value = sanitizeURL(value);
				domElement.setAttribute(key, value);
				break;
			case "action":
			case "formAction":
				if ("function" === typeof value) {
					domElement.setAttribute(key, "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");
					break;
				} else "function" === typeof prevValue && ("formAction" === key ? ("input" !== tag && setProp(domElement, tag, "name", props.name, props, null), setProp(domElement, tag, "formEncType", props.formEncType, props, null), setProp(domElement, tag, "formMethod", props.formMethod, props, null), setProp(domElement, tag, "formTarget", props.formTarget, props, null)) : (setProp(domElement, tag, "encType", props.encType, props, null), setProp(domElement, tag, "method", props.method, props, null), setProp(domElement, tag, "target", props.target, props, null)));
				if (null == value || "symbol" === typeof value || "boolean" === typeof value) {
					domElement.removeAttribute(key);
					break;
				}
				value = sanitizeURL(value);
				domElement.setAttribute(key, value);
				break;
			case "onClick":
				null != value && (domElement.onclick = noop$1);
				return;
			case "onScroll":
				null != value && listenToNonDelegatedEvent("scroll", domElement);
				return;
			case "onScrollEnd":
				null != value && listenToNonDelegatedEvent("scrollend", domElement);
				return;
			case "dangerouslySetInnerHTML":
				if (null != value) {
					if ("object" !== typeof value || !("__html" in value)) throw Error(formatProdErrorMessage(61));
					key = value.__html;
					if (null != key) {
						if (null != props.children) throw Error(formatProdErrorMessage(60));
						(null != prevValue ? prevValue.__html : void 0) !== key && (domElement.innerHTML = key);
					}
				}
				break;
			case "multiple":
				domElement.multiple = value && "function" !== typeof value && "symbol" !== typeof value;
				break;
			case "muted":
				domElement.muted = value && "function" !== typeof value && "symbol" !== typeof value;
				break;
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "defaultValue":
			case "defaultChecked":
			case "innerHTML":
			case "ref": break;
			case "autoFocus": break;
			case "xlinkHref":
				if (null == value || "function" === typeof value || "boolean" === typeof value || "symbol" === typeof value) {
					domElement.removeAttribute("xlink:href");
					break;
				}
				key = sanitizeURL(value);
				domElement.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", key);
				break;
			case "contentEditable":
			case "spellCheck":
			case "draggable":
			case "value":
			case "autoReverse":
			case "externalResourcesRequired":
			case "focusable":
			case "preserveAlpha":
				null != value && "function" !== typeof value && "symbol" !== typeof value ? domElement.setAttribute(key, value) : domElement.removeAttribute(key);
				break;
			case "inert":
			case "allowFullScreen":
			case "async":
			case "autoPlay":
			case "controls":
			case "credentialless":
			case "default":
			case "defer":
			case "disabled":
			case "disablePictureInPicture":
			case "disableRemotePlayback":
			case "formNoValidate":
			case "hidden":
			case "loop":
			case "noModule":
			case "noValidate":
			case "open":
			case "playsInline":
			case "readOnly":
			case "required":
			case "reversed":
			case "scoped":
			case "seamless":
			case "itemScope":
				value && "function" !== typeof value && "symbol" !== typeof value ? domElement.setAttribute(key, "") : domElement.removeAttribute(key);
				break;
			case "capture":
			case "download":
				!0 === value ? domElement.setAttribute(key, "") : !1 !== value && null != value && "function" !== typeof value && "symbol" !== typeof value ? domElement.setAttribute(key, value) : domElement.removeAttribute(key);
				break;
			case "cols":
			case "rows":
			case "size":
			case "span":
				null != value && "function" !== typeof value && "symbol" !== typeof value && !isNaN(value) && 1 <= value ? domElement.setAttribute(key, value) : domElement.removeAttribute(key);
				break;
			case "rowSpan":
			case "start":
				null == value || "function" === typeof value || "symbol" === typeof value || isNaN(value) ? domElement.removeAttribute(key) : domElement.setAttribute(key, value);
				break;
			case "popover":
				listenToNonDelegatedEvent("beforetoggle", domElement);
				listenToNonDelegatedEvent("toggle", domElement);
				setValueForAttribute(domElement, "popover", value);
				break;
			case "xlinkActuate":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:actuate", value);
				break;
			case "xlinkArcrole":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:arcrole", value);
				break;
			case "xlinkRole":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:role", value);
				break;
			case "xlinkShow":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:show", value);
				break;
			case "xlinkTitle":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:title", value);
				break;
			case "xlinkType":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:type", value);
				break;
			case "xmlBase":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/XML/1998/namespace", "xml:base", value);
				break;
			case "xmlLang":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/XML/1998/namespace", "xml:lang", value);
				break;
			case "xmlSpace":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/XML/1998/namespace", "xml:space", value);
				break;
			case "is":
				setValueForAttribute(domElement, "is", value);
				break;
			case "innerText":
			case "textContent": return;
			default: if (!(2 < key.length) || "o" !== key[0] && "O" !== key[0] || "n" !== key[1] && "N" !== key[1]) key = aliases.get(key) || key, setValueForAttribute(domElement, key, value);
			else return;
		}
		viewTransitionMutationContext = !0;
	}
	function setPropOnCustomElement(domElement, tag, key, value, props, prevValue) {
		switch (key) {
			case "style":
				setValueForStyles(domElement, value, prevValue);
				return;
			case "dangerouslySetInnerHTML":
				if (null != value) {
					if ("object" !== typeof value || !("__html" in value)) throw Error(formatProdErrorMessage(61));
					key = value.__html;
					if (null != key) {
						if (null != props.children) throw Error(formatProdErrorMessage(60));
						(null != prevValue ? prevValue.__html : void 0) !== key && (domElement.innerHTML = key);
					}
				}
				break;
			case "children":
				if ("string" === typeof value) setTextContent(domElement, value);
				else if ("number" === typeof value || "bigint" === typeof value) setTextContent(domElement, "" + value);
				else return;
				break;
			case "onScroll":
				null != value && listenToNonDelegatedEvent("scroll", domElement);
				return;
			case "onScrollEnd":
				null != value && listenToNonDelegatedEvent("scrollend", domElement);
				return;
			case "onClick":
				null != value && (domElement.onclick = noop$1);
				return;
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "innerHTML":
			case "ref": return;
			case "innerText":
			case "textContent": return;
			default:
				if (!registrationNameDependencies.hasOwnProperty(key)) a: {
					if ("o" === key[0] && "n" === key[1] && (props = key.endsWith("Capture"), prevValue = key.slice(2, props ? key.length - 7 : void 0), tag = domElement[internalPropsKey] || null, tag = null != tag ? tag[key] : null, "function" === typeof tag && domElement.removeEventListener(prevValue, tag, props), "function" === typeof value)) {
						"function" !== typeof tag && null !== tag && (key in domElement ? domElement[key] = null : domElement.hasAttribute(key) && domElement.removeAttribute(key));
						domElement.addEventListener(prevValue, value, props);
						break a;
					}
					viewTransitionMutationContext = !0;
					key in domElement ? domElement[key] = value : !0 === value ? domElement.setAttribute(key, "") : setValueForAttribute(domElement, key, value);
				}
				return;
		}
		viewTransitionMutationContext = !0;
	}
	function setInitialProperties(domElement, tag, props) {
		switch (tag) {
			case "div":
			case "span":
			case "svg":
			case "path":
			case "a":
			case "g":
			case "p":
			case "li": break;
			case "img":
				listenToNonDelegatedEvent("error", domElement);
				listenToNonDelegatedEvent("load", domElement);
				var hasSrc = !1, hasSrcSet = !1, propKey;
				for (propKey in props) if (props.hasOwnProperty(propKey)) {
					var propValue = props[propKey];
					if (null != propValue) switch (propKey) {
						case "src":
							hasSrc = !0;
							break;
						case "srcSet":
							hasSrcSet = !0;
							break;
						case "children":
						case "dangerouslySetInnerHTML": throw Error(formatProdErrorMessage(137, tag));
						default: setProp(domElement, tag, propKey, propValue, props, null);
					}
				}
				hasSrcSet && setProp(domElement, tag, "srcSet", props.srcSet, props, null);
				hasSrc && setProp(domElement, tag, "src", props.src, props, null);
				return;
			case "input":
				listenToNonDelegatedEvent("invalid", domElement);
				var defaultValue = propKey = propValue = hasSrcSet = null, checked = null, defaultChecked = null;
				for (hasSrc in props) if (props.hasOwnProperty(hasSrc)) {
					var propValue$204 = props[hasSrc];
					if (null != propValue$204) switch (hasSrc) {
						case "name":
							hasSrcSet = propValue$204;
							break;
						case "type":
							propValue = propValue$204;
							break;
						case "checked":
							checked = propValue$204;
							break;
						case "defaultChecked":
							defaultChecked = propValue$204;
							break;
						case "value":
							propKey = propValue$204;
							break;
						case "defaultValue":
							defaultValue = propValue$204;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (null != propValue$204) throw Error(formatProdErrorMessage(137, tag));
							break;
						default: setProp(domElement, tag, hasSrc, propValue$204, props, null);
					}
				}
				initInput(domElement, propKey, defaultValue, checked, defaultChecked, propValue, hasSrcSet, !1);
				return;
			case "select":
				listenToNonDelegatedEvent("invalid", domElement);
				hasSrc = propValue = propKey = null;
				for (hasSrcSet in props) if (props.hasOwnProperty(hasSrcSet) && (defaultValue = props[hasSrcSet], null != defaultValue)) switch (hasSrcSet) {
					case "value":
						propKey = defaultValue;
						break;
					case "defaultValue":
						propValue = defaultValue;
						break;
					case "multiple": hasSrc = defaultValue;
					default: setProp(domElement, tag, hasSrcSet, defaultValue, props, null);
				}
				tag = propKey;
				props = propValue;
				domElement.multiple = !!hasSrc;
				null != tag ? updateOptions(domElement, !!hasSrc, tag, !1) : null != props && updateOptions(domElement, !!hasSrc, props, !0);
				return;
			case "textarea":
				listenToNonDelegatedEvent("invalid", domElement);
				propKey = hasSrcSet = hasSrc = null;
				for (propValue in props) if (props.hasOwnProperty(propValue) && (defaultValue = props[propValue], null != defaultValue)) switch (propValue) {
					case "value":
						hasSrc = defaultValue;
						break;
					case "defaultValue":
						hasSrcSet = defaultValue;
						break;
					case "children":
						propKey = defaultValue;
						break;
					case "dangerouslySetInnerHTML":
						if (null != defaultValue) throw Error(formatProdErrorMessage(91));
						break;
					default: setProp(domElement, tag, propValue, defaultValue, props, null);
				}
				initTextarea(domElement, hasSrc, hasSrcSet, propKey);
				return;
			case "option":
				for (checked in props) if (props.hasOwnProperty(checked) && (hasSrc = props[checked], null != hasSrc)) switch (checked) {
					case "selected":
						domElement.selected = hasSrc && "function" !== typeof hasSrc && "symbol" !== typeof hasSrc;
						break;
					default: setProp(domElement, tag, checked, hasSrc, props, null);
				}
				return;
			case "dialog":
				listenToNonDelegatedEvent("beforetoggle", domElement);
				listenToNonDelegatedEvent("toggle", domElement);
				listenToNonDelegatedEvent("cancel", domElement);
				listenToNonDelegatedEvent("close", domElement);
				break;
			case "iframe":
			case "object":
				listenToNonDelegatedEvent("load", domElement);
				break;
			case "video":
			case "audio":
				for (hasSrc = 0; hasSrc < mediaEventTypes.length; hasSrc++) listenToNonDelegatedEvent(mediaEventTypes[hasSrc], domElement);
				break;
			case "image":
				listenToNonDelegatedEvent("error", domElement);
				listenToNonDelegatedEvent("load", domElement);
				break;
			case "details":
				listenToNonDelegatedEvent("toggle", domElement);
				break;
			case "embed":
			case "source":
			case "link": listenToNonDelegatedEvent("error", domElement), listenToNonDelegatedEvent("load", domElement);
			case "area":
			case "base":
			case "br":
			case "col":
			case "hr":
			case "keygen":
			case "meta":
			case "param":
			case "track":
			case "wbr":
			case "menuitem":
				for (defaultChecked in props) if (props.hasOwnProperty(defaultChecked) && (hasSrc = props[defaultChecked], null != hasSrc)) switch (defaultChecked) {
					case "children":
					case "dangerouslySetInnerHTML": throw Error(formatProdErrorMessage(137, tag));
					default: setProp(domElement, tag, defaultChecked, hasSrc, props, null);
				}
				return;
			default: if (isCustomElement(tag)) {
				for (propValue$204 in props) props.hasOwnProperty(propValue$204) && (hasSrc = props[propValue$204], void 0 !== hasSrc && setPropOnCustomElement(domElement, tag, propValue$204, hasSrc, props, void 0));
				return;
			}
		}
		for (defaultValue in props) props.hasOwnProperty(defaultValue) && (hasSrc = props[defaultValue], null != hasSrc && setProp(domElement, tag, defaultValue, hasSrc, props, null));
	}
	var emptyProps = {};
	function updateProperties(domElement, tag, lastProps, nextProps) {
		switch (tag) {
			case "div":
			case "span":
			case "svg":
			case "path":
			case "a":
			case "g":
			case "p":
			case "li": break;
			case "input":
				var name = null, type = null, value = null, defaultValue = null, lastDefaultValue = null, checked = null, defaultChecked = null;
				for (propKey in lastProps) {
					var lastProp = lastProps[propKey];
					if (lastProps.hasOwnProperty(propKey) && null != lastProp) switch (propKey) {
						case "checked": break;
						case "value": break;
						case "defaultValue": lastDefaultValue = lastProp;
						default: nextProps.hasOwnProperty(propKey) || setProp(domElement, tag, propKey, null, nextProps, lastProp);
					}
				}
				for (var propKey$221 in nextProps) {
					var propKey = nextProps[propKey$221];
					lastProp = lastProps[propKey$221];
					if (nextProps.hasOwnProperty(propKey$221) && (null != propKey || null != lastProp)) switch (propKey$221) {
						case "type":
							propKey !== lastProp && (viewTransitionMutationContext = !0);
							type = propKey;
							break;
						case "name":
							propKey !== lastProp && (viewTransitionMutationContext = !0);
							name = propKey;
							break;
						case "checked":
							propKey !== lastProp && (viewTransitionMutationContext = !0);
							checked = propKey;
							break;
						case "defaultChecked":
							propKey !== lastProp && (viewTransitionMutationContext = !0);
							defaultChecked = propKey;
							break;
						case "value":
							propKey !== lastProp && (viewTransitionMutationContext = !0);
							value = propKey;
							break;
						case "defaultValue":
							propKey !== lastProp && (viewTransitionMutationContext = !0);
							defaultValue = propKey;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (null != propKey) throw Error(formatProdErrorMessage(137, tag));
							break;
						default: propKey !== lastProp && setProp(domElement, tag, propKey$221, propKey, nextProps, lastProp);
					}
				}
				updateInput(domElement, value, defaultValue, lastDefaultValue, checked, defaultChecked, type, name);
				return;
			case "select":
				propKey = value = defaultValue = propKey$221 = null;
				for (type in lastProps) if (lastDefaultValue = lastProps[type], lastProps.hasOwnProperty(type) && null != lastDefaultValue) switch (type) {
					case "value": break;
					case "multiple": propKey = lastDefaultValue;
					default: nextProps.hasOwnProperty(type) || setProp(domElement, tag, type, null, nextProps, lastDefaultValue);
				}
				for (name in nextProps) if (type = nextProps[name], lastDefaultValue = lastProps[name], nextProps.hasOwnProperty(name) && (null != type || null != lastDefaultValue)) switch (name) {
					case "value":
						type !== lastDefaultValue && (viewTransitionMutationContext = !0);
						propKey$221 = type;
						break;
					case "defaultValue":
						type !== lastDefaultValue && (viewTransitionMutationContext = !0);
						defaultValue = type;
						break;
					case "multiple": type !== lastDefaultValue && (viewTransitionMutationContext = !0), value = type;
					default: type !== lastDefaultValue && setProp(domElement, tag, name, type, nextProps, lastDefaultValue);
				}
				tag = defaultValue;
				lastProps = value;
				nextProps = propKey;
				null != propKey$221 ? updateOptions(domElement, !!lastProps, propKey$221, !1) : !!nextProps !== !!lastProps && (null != tag ? updateOptions(domElement, !!lastProps, tag, !0) : updateOptions(domElement, !!lastProps, lastProps ? [] : "", !1));
				return;
			case "textarea":
				propKey = propKey$221 = null;
				for (defaultValue in lastProps) if (name = lastProps[defaultValue], lastProps.hasOwnProperty(defaultValue) && null != name && !nextProps.hasOwnProperty(defaultValue)) switch (defaultValue) {
					case "value": break;
					case "children": break;
					default: setProp(domElement, tag, defaultValue, null, nextProps, name);
				}
				for (value in nextProps) if (name = nextProps[value], type = lastProps[value], nextProps.hasOwnProperty(value) && (null != name || null != type)) switch (value) {
					case "value":
						name !== type && (viewTransitionMutationContext = !0);
						propKey$221 = name;
						break;
					case "defaultValue":
						name !== type && (viewTransitionMutationContext = !0);
						propKey = name;
						break;
					case "children": break;
					case "dangerouslySetInnerHTML":
						if (null != name) throw Error(formatProdErrorMessage(91));
						break;
					default: name !== type && setProp(domElement, tag, value, name, nextProps, type);
				}
				updateTextarea(domElement, propKey$221, propKey);
				return;
			case "option":
				for (var propKey$237 in lastProps) if (propKey$221 = lastProps[propKey$237], lastProps.hasOwnProperty(propKey$237) && null != propKey$221 && !nextProps.hasOwnProperty(propKey$237)) switch (propKey$237) {
					case "selected":
						domElement.selected = !1;
						break;
					default: setProp(domElement, tag, propKey$237, null, nextProps, propKey$221);
				}
				for (lastDefaultValue in nextProps) if (propKey$221 = nextProps[lastDefaultValue], propKey = lastProps[lastDefaultValue], nextProps.hasOwnProperty(lastDefaultValue) && propKey$221 !== propKey && (null != propKey$221 || null != propKey)) switch (lastDefaultValue) {
					case "selected":
						propKey$221 !== propKey && (viewTransitionMutationContext = !0);
						domElement.selected = propKey$221 && "function" !== typeof propKey$221 && "symbol" !== typeof propKey$221;
						break;
					default: setProp(domElement, tag, lastDefaultValue, propKey$221, nextProps, propKey);
				}
				return;
			case "img":
			case "link":
			case "area":
			case "base":
			case "br":
			case "col":
			case "embed":
			case "hr":
			case "keygen":
			case "meta":
			case "param":
			case "source":
			case "track":
			case "wbr":
			case "menuitem":
				for (var propKey$242 in lastProps) propKey$221 = lastProps[propKey$242], lastProps.hasOwnProperty(propKey$242) && null != propKey$221 && !nextProps.hasOwnProperty(propKey$242) && setProp(domElement, tag, propKey$242, null, nextProps, propKey$221);
				for (checked in nextProps) if (propKey$221 = nextProps[checked], propKey = lastProps[checked], nextProps.hasOwnProperty(checked) && propKey$221 !== propKey && (null != propKey$221 || null != propKey)) switch (checked) {
					case "children":
					case "dangerouslySetInnerHTML":
						if (null != propKey$221) throw Error(formatProdErrorMessage(137, tag));
						break;
					default: setProp(domElement, tag, checked, propKey$221, nextProps, propKey);
				}
				return;
			default: if (isCustomElement(tag)) {
				for (var propKey$247 in lastProps) propKey$221 = lastProps[propKey$247], lastProps.hasOwnProperty(propKey$247) && void 0 !== propKey$221 && !nextProps.hasOwnProperty(propKey$247) && setPropOnCustomElement(domElement, tag, propKey$247, void 0, nextProps, propKey$221);
				for (defaultChecked in nextProps) propKey$221 = nextProps[defaultChecked], propKey = lastProps[defaultChecked], !nextProps.hasOwnProperty(defaultChecked) || propKey$221 === propKey || void 0 === propKey$221 && void 0 === propKey || setPropOnCustomElement(domElement, tag, defaultChecked, propKey$221, nextProps, propKey);
				return;
			}
		}
		for (var propKey$252 in lastProps) propKey$221 = lastProps[propKey$252], lastProps.hasOwnProperty(propKey$252) && null != propKey$221 && !nextProps.hasOwnProperty(propKey$252) && setProp(domElement, tag, propKey$252, null, nextProps, propKey$221);
		for (lastProp in nextProps) propKey$221 = nextProps[lastProp], propKey = lastProps[lastProp], !nextProps.hasOwnProperty(lastProp) || propKey$221 === propKey || null == propKey$221 && null == propKey || setProp(domElement, tag, lastProp, propKey$221, nextProps, propKey);
	}
	function isLikelyStaticResource(initiatorType) {
		switch (initiatorType) {
			case "css":
			case "script":
			case "font":
			case "img":
			case "image":
			case "input":
			case "link": return !0;
			default: return !1;
		}
	}
	function estimateBandwidth() {
		if ("function" === typeof performance.getEntriesByType) {
			for (var count = 0, bits = 0, resourceEntries = performance.getEntriesByType("resource"), i = 0; i < resourceEntries.length; i++) {
				var entry = resourceEntries[i], transferSize = entry.transferSize, initiatorType = entry.initiatorType, duration = entry.duration;
				if (transferSize && duration && isLikelyStaticResource(initiatorType)) {
					initiatorType = 0;
					duration = entry.responseEnd;
					for (i += 1; i < resourceEntries.length; i++) {
						var overlapEntry = resourceEntries[i], overlapStartTime = overlapEntry.startTime;
						if (overlapStartTime > duration) break;
						var overlapTransferSize = overlapEntry.transferSize, overlapInitiatorType = overlapEntry.initiatorType;
						overlapTransferSize && isLikelyStaticResource(overlapInitiatorType) && (overlapEntry = overlapEntry.responseEnd, initiatorType += overlapTransferSize * (overlapEntry < duration ? 1 : (duration - overlapStartTime) / (overlapEntry - overlapStartTime)));
					}
					--i;
					bits += 8 * (transferSize + initiatorType) / (entry.duration / 1e3);
					count++;
					if (10 < count) break;
				}
			}
			if (0 < count) return bits / count / 1e6;
		}
		return navigator.connection && (count = navigator.connection.downlink, "number" === typeof count) ? count : 5;
	}
	var eventsEnabled = null, selectionInformation = null;
	function getOwnerDocumentFromRootContainer(rootContainerElement) {
		return 9 === rootContainerElement.nodeType ? rootContainerElement : rootContainerElement.ownerDocument;
	}
	function getOwnHostContext(namespaceURI) {
		switch (namespaceURI) {
			case "http://www.w3.org/2000/svg": return 1;
			case "http://www.w3.org/1998/Math/MathML": return 2;
			default: return 0;
		}
	}
	function getChildHostContextProd(parentNamespace, type) {
		if (0 === parentNamespace) switch (type) {
			case "svg": return 1;
			case "math": return 2;
			default: return 0;
		}
		return 1 === parentNamespace && "foreignObject" === type ? 0 : parentNamespace;
	}
	function createHoistableInstance(type, props, rootContainerInstance, internalInstanceHandle) {
		rootContainerInstance = getOwnerDocumentFromRootContainer(rootContainerInstance).createElement(type);
		rootContainerInstance[internalInstanceKey] = internalInstanceHandle;
		rootContainerInstance[internalPropsKey] = props;
		setInitialProperties(rootContainerInstance, type, props);
		markNodeAsHoistable(rootContainerInstance);
		return rootContainerInstance;
	}
	function shouldSetTextContent(type, props) {
		return "textarea" === type || "noscript" === type || "string" === typeof props.children || "number" === typeof props.children || "bigint" === typeof props.children || "object" === typeof props.dangerouslySetInnerHTML && null !== props.dangerouslySetInnerHTML && null != props.dangerouslySetInnerHTML.__html;
	}
	var currentPopstateTransitionEvent = null;
	function shouldAttemptEagerTransition() {
		var event = window.event;
		if (event && "popstate" === event.type) {
			if (event === currentPopstateTransitionEvent) return !1;
			currentPopstateTransitionEvent = event;
			return !0;
		}
		currentPopstateTransitionEvent = null;
		return !1;
	}
	var scheduleTimeout = "function" === typeof setTimeout ? setTimeout : void 0, cancelTimeout = "function" === typeof clearTimeout ? clearTimeout : void 0, localPromise = "function" === typeof Promise ? Promise : void 0, localRequestAnimationFrame = "function" === typeof requestAnimationFrame ? requestAnimationFrame : scheduleTimeout, scheduleMicrotask = "function" === typeof queueMicrotask ? queueMicrotask : "undefined" !== typeof localPromise ? function(callback) {
		return localPromise.resolve(null).then(callback).catch(handleErrorInNextTick);
	} : scheduleTimeout;
	function handleErrorInNextTick(error) {
		setTimeout(function() {
			throw error;
		});
	}
	function isSingletonScope(type) {
		return "head" === type;
	}
	function clearHydrationBoundary(parentInstance, hydrationInstance) {
		var node = hydrationInstance, depth = 0;
		do {
			var nextNode = node.nextSibling;
			parentInstance.removeChild(node);
			if (nextNode && 8 === nextNode.nodeType) if (node = nextNode.data, "/$" === node || "/&" === node) {
				if (0 === depth) {
					parentInstance.removeChild(nextNode);
					retryIfBlockedOn(hydrationInstance);
					return;
				}
				depth--;
			} else if ("$" === node || "$?" === node || "$~" === node || "$!" === node || "&" === node) depth++;
			else if ("html" === node) clearSingletonPreambleContribution(parentInstance.ownerDocument.documentElement);
			else if ("head" === node) {
				node = parentInstance.ownerDocument.head;
				clearSingletonPreambleContribution(node);
				for (var node$jscomp$0 = node.firstChild; node$jscomp$0;) {
					var nextNode$jscomp$0 = node$jscomp$0.nextSibling, nodeName = node$jscomp$0.nodeName;
					node$jscomp$0[internalHoistableMarker] || "SCRIPT" === nodeName || "STYLE" === nodeName || "LINK" === nodeName && "stylesheet" === node$jscomp$0.rel.toLowerCase() || node.removeChild(node$jscomp$0);
					node$jscomp$0 = nextNode$jscomp$0;
				}
			} else "body" === node && clearSingletonPreambleContribution(parentInstance.ownerDocument.body);
			node = nextNode;
		} while (node);
		retryIfBlockedOn(hydrationInstance);
	}
	function hideOrUnhideDehydratedBoundary(suspenseInstance, isHidden) {
		var node = suspenseInstance;
		suspenseInstance = 0;
		do {
			var nextNode = node.nextSibling;
			1 === node.nodeType ? isHidden ? (node._stashedDisplay = node.style.display, node.style.display = "none") : (node.style.display = node._stashedDisplay || "", "" === node.getAttribute("style") && node.removeAttribute("style")) : 3 === node.nodeType && (isHidden ? (node._stashedText = node.nodeValue, node.nodeValue = "") : node.nodeValue = node._stashedText || "");
			if (nextNode && 8 === nextNode.nodeType) if (node = nextNode.data, "/$" === node) if (0 === suspenseInstance) break;
			else suspenseInstance--;
			else "$" !== node && "$?" !== node && "$~" !== node && "$!" !== node || suspenseInstance++;
			node = nextNode;
		} while (node);
	}
	function applyViewTransitionName(instance, name, className) {
		name = CSS.escape(name) !== name ? "r-" + btoa(name).replace(/=/g, "") : name;
		instance.style.viewTransitionName = name;
		null != className && (instance.style.viewTransitionClass = className);
		className = getComputedStyle(instance);
		if ("inline" === className.display) {
			name = instance.getClientRects();
			if (1 === name.length) var JSCompiler_inline_result = 1;
			else for (var i = JSCompiler_inline_result = 0; i < name.length; i++) {
				var rect = name[i];
				0 < rect.width && 0 < rect.height && JSCompiler_inline_result++;
			}
			1 === JSCompiler_inline_result && (instance = instance.style, instance.display = 1 === name.length ? "inline-block" : "block", instance.marginTop = "-" + className.paddingTop, instance.marginBottom = "-" + className.paddingBottom);
		}
	}
	function restoreViewTransitionName(instance, props) {
		instance = instance.style;
		props = props.style;
		var viewTransitionName = null != props ? props.hasOwnProperty("viewTransitionName") ? props.viewTransitionName : props.hasOwnProperty("view-transition-name") ? props["view-transition-name"] : null : null;
		instance.viewTransitionName = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : ("" + viewTransitionName).trim();
		viewTransitionName = null != props ? props.hasOwnProperty("viewTransitionClass") ? props.viewTransitionClass : props.hasOwnProperty("view-transition-class") ? props["view-transition-class"] : null : null;
		instance.viewTransitionClass = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : ("" + viewTransitionName).trim();
		"inline-block" === instance.display && (null == props ? instance.display = instance.margin = "" : (viewTransitionName = props.display, instance.display = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : viewTransitionName, viewTransitionName = props.margin, null != viewTransitionName ? instance.margin = viewTransitionName : (viewTransitionName = props.hasOwnProperty("marginTop") ? props.marginTop : props["margin-top"], instance.marginTop = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : viewTransitionName, props = props.hasOwnProperty("marginBottom") ? props.marginBottom : props["margin-bottom"], instance.marginBottom = null == props || "boolean" === typeof props ? "" : props)));
	}
	function createMeasurement(rect, computedStyle, element) {
		element = element.ownerDocument.defaultView;
		return {
			rect,
			abs: "absolute" === computedStyle.position || "fixed" === computedStyle.position,
			clip: "none" !== computedStyle.clipPath || "visible" !== computedStyle.overflow || "none" !== computedStyle.filter || "none" !== computedStyle.mask || "none" !== computedStyle.mask || "0px" !== computedStyle.borderRadius,
			view: 0 <= rect.bottom && 0 <= rect.right && rect.top <= element.innerHeight && rect.left <= element.innerWidth
		};
	}
	function measureInstance(instance) {
		return createMeasurement(instance.getBoundingClientRect(), getComputedStyle(instance), instance);
	}
	function measureClonedInstance(instance) {
		var measuredRect = instance.getBoundingClientRect();
		measuredRect = new DOMRect(measuredRect.x + 2e4, measuredRect.y + 2e4, measuredRect.width, measuredRect.height);
		var computedStyle = getComputedStyle(instance);
		return createMeasurement(measuredRect, computedStyle, instance);
	}
	function forceLayout(ownerDocument) {
		return ownerDocument.documentElement.clientHeight;
	}
	function waitForImageToLoad(resolve) {
		this.addEventListener("load", resolve);
		this.addEventListener("error", resolve);
	}
	function startViewTransition(suspendedState, rootContainer, transitionTypes, mutationCallback, layoutCallback, afterMutationCallback, spawnedWorkCallback, passiveCallback, errorCallback) {
		var ownerDocument = 9 === rootContainer.nodeType ? rootContainer : rootContainer.ownerDocument;
		try {
			var transition = ownerDocument.startViewTransition({
				update: function() {
					var ownerWindow = ownerDocument.defaultView, pendingNavigation = ownerWindow.navigation && ownerWindow.navigation.transition, previousFontLoadingStatus = ownerDocument.fonts.status;
					mutationCallback();
					var blockingPromises = [];
					"loaded" === previousFontLoadingStatus && (forceLayout(ownerDocument), "loading" === ownerDocument.fonts.status && blockingPromises.push(ownerDocument.fonts.ready));
					previousFontLoadingStatus = blockingPromises.length;
					if (null !== suspendedState) for (var suspenseyImages = suspendedState.suspenseyImages, imgBytes = 0, i = 0; i < suspenseyImages.length; i++) {
						var suspenseyImage = suspenseyImages[i];
						if (!suspenseyImage.complete) {
							var rect = suspenseyImage.getBoundingClientRect();
							if (0 < rect.bottom && 0 < rect.right && rect.top < ownerWindow.innerHeight && rect.left < ownerWindow.innerWidth) {
								imgBytes += estimateImageBytes(suspenseyImage);
								if (imgBytes > estimatedBytesWithinLimit) {
									blockingPromises.length = previousFontLoadingStatus;
									break;
								}
								suspenseyImage = new Promise(waitForImageToLoad.bind(suspenseyImage));
								blockingPromises.push(suspenseyImage);
							}
						}
					}
					if (0 < blockingPromises.length) return ownerWindow = Promise.race([Promise.all(blockingPromises), new Promise(function(resolve) {
						return setTimeout(resolve, 500);
					})]).then(layoutCallback, layoutCallback), (pendingNavigation ? Promise.allSettled([pendingNavigation.finished, ownerWindow]) : ownerWindow).then(afterMutationCallback, afterMutationCallback);
					layoutCallback();
					if (pendingNavigation) return pendingNavigation.finished.then(afterMutationCallback, afterMutationCallback);
					afterMutationCallback();
				},
				types: transitionTypes
			});
			ownerDocument.__reactViewTransition = transition;
			var viewTransitionAnimations = [];
			transition.ready.then(function() {
				for (var animations = ownerDocument.documentElement.getAnimations({ subtree: !0 }), i = 0; i < animations.length; i++) {
					var animation = animations[i], effect = animation.effect, pseudoElement = effect.pseudoElement;
					if (null != pseudoElement && pseudoElement.startsWith("::view-transition")) {
						viewTransitionAnimations.push(animation);
						animation = effect.getKeyframes();
						for (var height = pseudoElement = void 0, unchangedDimensions = !0, j = 0; j < animation.length; j++) {
							var keyframe = animation[j], w = keyframe.width;
							if (void 0 === pseudoElement) pseudoElement = w;
							else if (pseudoElement !== w) {
								unchangedDimensions = !1;
								break;
							}
							w = keyframe.height;
							if (void 0 === height) height = w;
							else if (height !== w) {
								unchangedDimensions = !1;
								break;
							}
							delete keyframe.width;
							delete keyframe.height;
							"none" === keyframe.transform && delete keyframe.transform;
						}
						unchangedDimensions && void 0 !== pseudoElement && void 0 !== height && (effect.setKeyframes(animation), unchangedDimensions = getComputedStyle(effect.target, effect.pseudoElement), unchangedDimensions.width !== pseudoElement || unchangedDimensions.height !== height) && (unchangedDimensions = animation[0], unchangedDimensions.width = pseudoElement, unchangedDimensions.height = height, unchangedDimensions = animation[animation.length - 1], unchangedDimensions.width = pseudoElement, unchangedDimensions.height = height, effect.setKeyframes(animation));
					}
				}
				spawnedWorkCallback();
			}, function(error) {
				ownerDocument.__reactViewTransition === transition && (ownerDocument.__reactViewTransition = null);
				try {
					if ("object" === typeof error && null !== error) switch (error.name) {
						case "InvalidStateError": if ("View transition was skipped because document visibility state is hidden." === error.message || "Skipping view transition because document visibility state has become hidden." === error.message || "Skipping view transition because viewport size changed." === error.message || "Transition was aborted because of invalid state" === error.message) error = null;
					}
					null !== error && errorCallback(error);
				} finally {
					mutationCallback(), layoutCallback(), spawnedWorkCallback();
				}
			});
			transition.finished.finally(function() {
				for (var i = 0; i < viewTransitionAnimations.length; i++) viewTransitionAnimations[i].cancel();
				ownerDocument.__reactViewTransition === transition && (ownerDocument.__reactViewTransition = null);
				passiveCallback();
			});
			return transition;
		} catch (x) {
			return mutationCallback(), layoutCallback(), spawnedWorkCallback(), null;
		}
	}
	function ViewTransitionPseudoElement(pseudo, name) {
		this._scope = document.documentElement;
		this._selector = "::view-transition-" + pseudo + "(" + name + ")";
	}
	ViewTransitionPseudoElement.prototype.animate = function(keyframes, options) {
		options = "number" === typeof options ? { duration: options } : assign({}, options);
		options.pseudoElement = this._selector;
		return this._scope.animate(keyframes, options);
	};
	ViewTransitionPseudoElement.prototype.getAnimations = function() {
		for (var scope = this._scope, selector = this._selector, animations = scope.getAnimations({ subtree: !0 }), result = [], i = 0; i < animations.length; i++) {
			var effect = animations[i].effect;
			null !== effect && effect.target === scope && effect.pseudoElement === selector && result.push(animations[i]);
		}
		return result;
	};
	ViewTransitionPseudoElement.prototype.getComputedStyle = function() {
		return getComputedStyle(this._scope, this._selector);
	};
	function createViewTransitionInstance(name) {
		return {
			name,
			group: new ViewTransitionPseudoElement("group", name),
			imagePair: new ViewTransitionPseudoElement("image-pair", name),
			old: new ViewTransitionPseudoElement("old", name),
			new: new ViewTransitionPseudoElement("new", name)
		};
	}
	function FragmentInstance(fragmentFiber) {
		this._fragmentFiber = fragmentFiber;
		this._observers = this._eventListeners = null;
	}
	FragmentInstance.prototype.addEventListener = function(type, listener, optionsOrUseCapture) {
		var signal = null, cleanup = null;
		if (null != optionsOrUseCapture && "boolean" !== typeof optionsOrUseCapture && (signal = optionsOrUseCapture.signal || null, null !== signal && signal.aborted)) return;
		null === this._eventListeners && (this._eventListeners = []);
		var listeners = this._eventListeners;
		if (-1 === indexOfEventListener(listeners, type, listener, optionsOrUseCapture)) {
			var fragmentInstance = this, attachedListener = listener;
			null != optionsOrUseCapture && "boolean" !== typeof optionsOrUseCapture && !0 === optionsOrUseCapture.once && (attachedListener = function(event) {
				fragmentInstance.removeEventListener(type, listener, optionsOrUseCapture);
				"function" === typeof listener ? listener.call(this, event) : listener.handleEvent(event);
			});
			null !== signal && (cleanup = fragmentInstance.removeEventListener.bind(fragmentInstance, type, listener, optionsOrUseCapture), signal.addEventListener("abort", cleanup, { once: !0 }), cleanup = signal.removeEventListener.bind(signal, "abort", cleanup));
			signal = getAttachOptions(optionsOrUseCapture);
			listeners.push({
				type,
				listener,
				optionsOrUseCapture,
				attachedListener,
				cleanup
			});
			traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, addEventListenerToChild, type, attachedListener, signal);
		}
		this._eventListeners = listeners;
	};
	function addEventListenerToChild(child, type, listener, optionsOrUseCapture) {
		getInstanceFromHostFiber(child).addEventListener(type, listener, optionsOrUseCapture);
		return !1;
	}
	FragmentInstance.prototype.removeEventListener = function(type, listener, optionsOrUseCapture) {
		var listeners = this._eventListeners;
		if (null !== listeners && (listener = indexOfEventListener(listeners, type, listener, optionsOrUseCapture), -1 !== listener)) {
			var _listeners$index = listeners[listener];
			optionsOrUseCapture = _listeners$index.attachedListener;
			var cleanup = _listeners$index.cleanup;
			_listeners$index = getAttachOptions(_listeners$index.optionsOrUseCapture);
			traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, removeEventListenerFromChild, type, optionsOrUseCapture, _listeners$index);
			listeners.splice(listener, 1);
			null !== cleanup && cleanup();
		}
	};
	function removeEventListenerFromChild(child, type, listener, optionsOrUseCapture) {
		getInstanceFromHostFiber(child).removeEventListener(type, listener, optionsOrUseCapture);
		return !1;
	}
	function getAttachOptions(opts) {
		return null != opts && "boolean" !== typeof opts && (!0 === opts.once || opts.signal instanceof AbortSignal) ? {
			capture: opts.capture,
			passive: opts.passive
		} : opts;
	}
	function normalizeListenerOptions(opts) {
		return null == opts ? "c=0" : "boolean" === typeof opts ? "c=" + (opts ? "1" : "0") : "c=" + (opts.capture ? "1" : "0");
	}
	function indexOfEventListener(eventListeners, type, listener, optionsOrUseCapture) {
		if (0 === eventListeners.length) return -1;
		optionsOrUseCapture = normalizeListenerOptions(optionsOrUseCapture);
		for (var i = 0; i < eventListeners.length; i++) {
			var item = eventListeners[i];
			if (item.type === type && item.listener === listener && normalizeListenerOptions(item.optionsOrUseCapture) === optionsOrUseCapture) return i;
		}
		return -1;
	}
	FragmentInstance.prototype.dispatchEvent = function(event) {
		var parentHostFiber = getFragmentParentInstanceOrContainerFiber(this._fragmentFiber);
		if (null === parentHostFiber) return !0;
		parentHostFiber = getInstanceFromHostFiber(parentHostFiber);
		var eventListeners = this._eventListeners;
		if (null !== eventListeners && 0 < eventListeners.length || !event.bubbles) {
			var temp = 9 === parentHostFiber.nodeType ? parentHostFiber.createComment("") : document.createTextNode("");
			if (eventListeners) for (var i = 0; i < eventListeners.length; i++) {
				var _eventListeners$i = eventListeners[i];
				temp.addEventListener(_eventListeners$i.type, _eventListeners$i.attachedListener, getAttachOptions(_eventListeners$i.optionsOrUseCapture));
			}
			parentHostFiber.appendChild(temp);
			event = temp.dispatchEvent(event);
			if (eventListeners) for (i = 0; i < eventListeners.length; i++) _eventListeners$i = eventListeners[i], temp.removeEventListener(_eventListeners$i.type, _eventListeners$i.attachedListener, getAttachOptions(_eventListeners$i.optionsOrUseCapture));
			parentHostFiber.removeChild(temp);
			return event;
		}
		return parentHostFiber.dispatchEvent(event);
	};
	FragmentInstance.prototype.focus = function(focusOptions) {
		traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !0, setFocusOnFiberIfFocusable, focusOptions, void 0, void 0);
	};
	function setFocusOnFiberIfFocusable(fiber, focusOptions) {
		if (6 === fiber.tag) return !1;
		fiber = getInstanceFromHostFiber(fiber);
		return setFocusIfFocusable(fiber, focusOptions);
	}
	FragmentInstance.prototype.focusLast = function(focusOptions) {
		var children = [];
		traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !0, collectChildren, children, void 0, void 0);
		for (var i = children.length - 1; 0 <= i && !setFocusOnFiberIfFocusable(children[i], focusOptions); i--);
	};
	function collectChildren(child, collection) {
		collection.push(child);
		return !1;
	}
	FragmentInstance.prototype.blur = function() {
		var parentHostFiber = getFragmentParentInstanceOrContainerFiber(this._fragmentFiber);
		null !== parentHostFiber && (parentHostFiber = getInstanceFromHostFiber(parentHostFiber), parentHostFiber = getOwnerDocumentFromRootContainer(parentHostFiber).activeElement, null !== parentHostFiber && traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, blurActiveElementWithinFragment, parentHostFiber, void 0, void 0));
	};
	function blurActiveElementWithinFragment(child, activeElement) {
		if (6 === child.tag) return !1;
		child = getInstanceFromHostFiber(child);
		return child === activeElement || child.contains(activeElement) ? (activeElement.blur(), !0) : !1;
	}
	FragmentInstance.prototype.observeUsing = function(observer) {
		null === this._observers && (this._observers = /* @__PURE__ */ new Set());
		this._observers.add(observer);
		traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, observeChild, observer, void 0, void 0);
	};
	function observeChild(child, observer) {
		if (6 === child.tag) return !1;
		child = getInstanceFromHostFiber(child);
		observer.observe(child);
		return !1;
	}
	FragmentInstance.prototype.unobserveUsing = function(observer) {
		var observers = this._observers;
		if (null !== observers && observers.has(observer)) {
			observers.delete(observer);
			traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, unobserveChild, observer, void 0, void 0);
			for (var i = observers = 0; i < pendingIntersectionUnobserves.length; i++) {
				var pending = pendingIntersectionUnobserves[i];
				pending.fragmentInstance === this && pending.observer === observer ? observer.unobserve(pending.instance) : pendingIntersectionUnobserves[observers++] = pending;
			}
			pendingIntersectionUnobserves.length = observers;
		}
	};
	function unobserveChild(child, observer) {
		if (6 === child.tag) return !1;
		child = getInstanceFromHostFiber(child);
		observer.unobserve(child);
		return !1;
	}
	var pendingIntersectionUnobserves = [], intersectionUnobserveScheduled = !1;
	function schedulePendingIntersectionUnobserve(fragmentInstance, observer, instance) {
		pendingIntersectionUnobserves.push({
			fragmentInstance,
			observer,
			instance
		});
		intersectionUnobserveScheduled || (intersectionUnobserveScheduled = !0, requestPostPaintCallback(function() {
			intersectionUnobserveScheduled = !1;
			var pending = pendingIntersectionUnobserves;
			pendingIntersectionUnobserves = [];
			for (var i = 0; i < pending.length; i++) {
				var item = pending[i];
				item.observer.unobserve(item.instance);
			}
		}));
	}
	FragmentInstance.prototype.getClientRects = function() {
		var rects = [];
		traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, collectClientRects, rects, void 0, void 0);
		return rects;
	};
	function collectClientRects(child, rects) {
		if (6 === child.tag) {
			child = child.stateNode;
			var range = child.ownerDocument.createRange();
			range.selectNodeContents(child);
			rects.push.apply(rects, range.getClientRects());
		} else child = getInstanceFromHostFiber(child), rects.push.apply(rects, child.getClientRects());
		return !1;
	}
	FragmentInstance.prototype.getRootNode = function(getRootNodeOptions) {
		var parentHostFiber = getFragmentParentInstanceOrContainerFiber(this._fragmentFiber);
		return null === parentHostFiber ? this : getInstanceFromHostFiber(parentHostFiber).getRootNode(getRootNodeOptions);
	};
	FragmentInstance.prototype.compareDocumentPosition = function(otherNode) {
		var parentHostFiber = getFragmentParentInstanceOrContainerFiber(this._fragmentFiber);
		if (null === parentHostFiber) return Node.DOCUMENT_POSITION_DISCONNECTED;
		var children = [];
		traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, collectChildren, children, void 0, void 0);
		var parentHostInstance = getInstanceFromHostFiber(parentHostFiber);
		if (0 === children.length) {
			children = parentHostInstance;
			if (fiberIsPortaledIntoHost(this._fragmentFiber)) {
				a: {
					for (parentHostFiber = this._fragmentFiber.return; null !== parentHostFiber;) {
						if (4 === parentHostFiber.tag) {
							parentHostFiber = parentHostFiber.stateNode.containerInfo;
							break a;
						}
						if (3 === parentHostFiber.tag || 5 === parentHostFiber.tag || 27 === parentHostFiber.tag) break;
						parentHostFiber = parentHostFiber.return;
					}
					parentHostFiber = null;
				}
				null != parentHostFiber && (children = parentHostFiber);
			}
			parentHostFiber = this._fragmentFiber;
			var result = parentHostInstance = children.compareDocumentPosition(otherNode);
			children === otherNode ? result = Node.DOCUMENT_POSITION_CONTAINS : parentHostInstance & Node.DOCUMENT_POSITION_CONTAINED_BY && (children = getFragmentInstanceOrTextInstanceSiblings(parentHostFiber)[1], null === children ? result = Node.DOCUMENT_POSITION_PRECEDING : (otherNode = getInstanceFromHostFiber(children).compareDocumentPosition(otherNode), result = 0 === otherNode || otherNode & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING));
			return result |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
		}
		parentHostFiber = getInstanceFromHostFiber(children[0]);
		result = getInstanceFromHostFiber(children[children.length - 1]);
		var parentHostInstanceFromDOM = fiberIsPortaledIntoHost(this._fragmentFiber) ? parentHostFiber.parentElement : parentHostInstance;
		if (null == parentHostInstanceFromDOM) return Node.DOCUMENT_POSITION_DISCONNECTED;
		parentHostInstance = parentHostInstanceFromDOM.compareDocumentPosition(parentHostFiber) & Node.DOCUMENT_POSITION_CONTAINED_BY;
		parentHostInstanceFromDOM = parentHostInstanceFromDOM.compareDocumentPosition(result) & Node.DOCUMENT_POSITION_CONTAINED_BY;
		var firstResult = parentHostFiber.compareDocumentPosition(otherNode), lastResult = result.compareDocumentPosition(otherNode), otherNodeIsWithinFirstOrLastChild = firstResult & Node.DOCUMENT_POSITION_CONTAINED_BY || lastResult & Node.DOCUMENT_POSITION_CONTAINED_BY;
		lastResult = parentHostInstance && parentHostInstanceFromDOM && firstResult & Node.DOCUMENT_POSITION_FOLLOWING && lastResult & Node.DOCUMENT_POSITION_PRECEDING;
		parentHostFiber = parentHostInstance && parentHostFiber === otherNode || parentHostInstanceFromDOM && result === otherNode || otherNodeIsWithinFirstOrLastChild || lastResult ? Node.DOCUMENT_POSITION_CONTAINED_BY : !parentHostInstance && parentHostFiber === otherNode || !parentHostInstanceFromDOM && result === otherNode ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : firstResult;
		return parentHostFiber & Node.DOCUMENT_POSITION_DISCONNECTED || parentHostFiber & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || validateDocumentPositionWithFiberTree(parentHostFiber, this._fragmentFiber, children[0], children[children.length - 1], otherNode) ? parentHostFiber : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
	};
	function validateDocumentPositionWithFiberTree(documentPosition, fragmentFiber, precedingBoundaryFiber, followingBoundaryFiber, otherNode) {
		var otherFiber = getClosestInstanceFromNode(otherNode);
		if (documentPosition & Node.DOCUMENT_POSITION_CONTAINED_BY) {
			if (precedingBoundaryFiber = !!otherFiber) a: {
				for (; null !== otherFiber;) {
					if (7 === otherFiber.tag && (otherFiber === fragmentFiber || otherFiber.alternate === fragmentFiber)) {
						precedingBoundaryFiber = !0;
						break a;
					}
					otherFiber = otherFiber.return;
				}
				precedingBoundaryFiber = !1;
			}
			return precedingBoundaryFiber;
		}
		if (documentPosition & Node.DOCUMENT_POSITION_CONTAINS) {
			if (null === otherFiber) return otherFiber = otherNode.ownerDocument, otherNode === otherFiber || otherNode === otherFiber.documentElement || otherNode === otherFiber.body;
			a: {
				otherFiber = fragmentFiber;
				for (fragmentFiber = getFragmentParentInstanceOrContainerFiber(fragmentFiber); null !== otherFiber;) {
					if (!(5 !== otherFiber.tag && 3 !== otherFiber.tag && 27 !== otherFiber.tag || otherFiber !== fragmentFiber && otherFiber.alternate !== fragmentFiber)) {
						otherFiber = !0;
						break a;
					}
					otherFiber = otherFiber.return;
				}
				otherFiber = !1;
			}
			return otherFiber;
		}
		return documentPosition & Node.DOCUMENT_POSITION_PRECEDING ? ((fragmentFiber = !!otherFiber) && !(fragmentFiber = otherFiber === precedingBoundaryFiber) && (fragmentFiber = getLowestCommonAncestor(precedingBoundaryFiber, otherFiber, getParentForFragmentAncestors), null === fragmentFiber ? fragmentFiber = !1 : (traverseVisibleInstancesAndTextInstances(fragmentFiber, !0, isFiberPrecedingCheck, otherFiber, precedingBoundaryFiber), otherFiber = searchTarget, searchTarget = null, fragmentFiber = null !== otherFiber)), fragmentFiber) : documentPosition & Node.DOCUMENT_POSITION_FOLLOWING ? ((fragmentFiber = !!otherFiber) && !(fragmentFiber = otherFiber === followingBoundaryFiber) && (fragmentFiber = getLowestCommonAncestor(followingBoundaryFiber, otherFiber, getParentForFragmentAncestors), null === fragmentFiber ? fragmentFiber = !1 : (traverseVisibleInstancesAndTextInstances(fragmentFiber, !0, isFiberFollowingCheck, otherFiber, followingBoundaryFiber), otherFiber = searchTarget, searchBoundary = searchTarget = null, fragmentFiber = null !== otherFiber)), fragmentFiber) : !1;
	}
	function scrollTextNodeIntoView(textNode, resolvedAlignToTop) {
		var range = textNode.ownerDocument.createRange();
		range.selectNodeContents(textNode);
		textNode = range.getBoundingClientRect();
		window.scrollTo(window.scrollX + textNode.left, resolvedAlignToTop ? window.scrollY + textNode.top : window.scrollY + textNode.bottom - window.innerHeight);
	}
	FragmentInstance.prototype.scrollIntoView = function(alignToTop) {
		if ("object" === typeof alignToTop) throw Error(formatProdErrorMessage(566));
		var children = [];
		traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, collectChildren, children, void 0, void 0);
		var resolvedAlignToTop = !1 !== alignToTop;
		if (0 === children.length) {
			var hostSiblings = getFragmentInstanceOrTextInstanceSiblings(this._fragmentFiber);
			hostSiblings = resolvedAlignToTop ? hostSiblings[1] || hostSiblings[0] || getFragmentParentInstanceOrContainerFiber(this._fragmentFiber) : hostSiblings[0] || hostSiblings[1];
			if (null === hostSiblings) return;
			if (6 === hostSiblings.tag) {
				alignToTop = getInstanceFromHostFiber(hostSiblings);
				scrollTextNodeIntoView(alignToTop, resolvedAlignToTop);
				return;
			}
			hostSiblings = getInstanceFromHostFiber(hostSiblings);
			if (9 !== hostSiblings.nodeType) {
				if (11 === hostSiblings.nodeType) {
					resolvedAlignToTop = "host" in hostSiblings ? hostSiblings.host : null;
					null !== resolvedAlignToTop && resolvedAlignToTop.scrollIntoView(alignToTop);
					return;
				}
				hostSiblings.scrollIntoView(alignToTop);
			}
		}
		for (hostSiblings = resolvedAlignToTop ? children.length - 1 : 0; hostSiblings !== (resolvedAlignToTop ? -1 : children.length);) {
			var child = children[hostSiblings];
			6 === child.tag ? (child = getInstanceFromHostFiber(child), scrollTextNodeIntoView(child, resolvedAlignToTop)) : getInstanceFromHostFiber(child).scrollIntoView(alignToTop);
			hostSiblings += resolvedAlignToTop ? -1 : 1;
		}
	};
	function addFragmentHandleToFiber(child, fragmentInstance) {
		child = getInstanceFromHostFiber(child);
		addFragmentHandleToInstance(child, fragmentInstance);
		return !1;
	}
	function addFragmentHandleToInstance(instance, fragmentInstance) {
		instance.reactFragments ??= /* @__PURE__ */ new Set();
		instance.reactFragments.add(fragmentInstance);
	}
	function commitNewChildToFragmentInstance(childInstance, fragmentInstance) {
		var eventListeners = fragmentInstance._eventListeners;
		if (null !== eventListeners) for (var i$jscomp$0 = 0; i$jscomp$0 < eventListeners.length; i$jscomp$0++) {
			var _eventListeners$i3 = eventListeners[i$jscomp$0];
			childInstance.addEventListener(_eventListeners$i3.type, _eventListeners$i3.attachedListener, getAttachOptions(_eventListeners$i3.optionsOrUseCapture));
		}
		3 !== childInstance.nodeType && (eventListeners = fragmentInstance._observers, null !== eventListeners && eventListeners.forEach(function(observer) {
			for (var writeIdx = 0, i = 0; i < pendingIntersectionUnobserves.length; i++) {
				var pending = pendingIntersectionUnobserves[i];
				if (pending.fragmentInstance !== fragmentInstance || pending.observer !== observer || pending.instance !== childInstance) pendingIntersectionUnobserves[writeIdx++] = pending;
			}
			pendingIntersectionUnobserves.length = writeIdx;
			observer.observe(childInstance);
		}), addFragmentHandleToInstance(childInstance, fragmentInstance));
	}
	function deleteChildFromFragmentInstance(childInstance, fragmentInstance) {
		var eventListeners = fragmentInstance._eventListeners;
		if (null !== eventListeners) for (var i = 0; i < eventListeners.length; i++) {
			var _eventListeners$i4 = eventListeners[i];
			childInstance.removeEventListener(_eventListeners$i4.type, _eventListeners$i4.attachedListener, getAttachOptions(_eventListeners$i4.optionsOrUseCapture));
		}
		3 !== childInstance.nodeType && (eventListeners = fragmentInstance._observers, null !== eventListeners && eventListeners.forEach(function(observer) {
			"string" === typeof observer.rootMargin ? schedulePendingIntersectionUnobserve(fragmentInstance, observer, childInstance) : observer.unobserve(childInstance);
		}), null != childInstance.reactFragments && childInstance.reactFragments.delete(fragmentInstance));
	}
	function clearContainerSparingly(container) {
		var nextNode = container.firstChild;
		nextNode && 10 === nextNode.nodeType && (nextNode = nextNode.nextSibling);
		for (; nextNode;) {
			var node = nextNode;
			nextNode = nextNode.nextSibling;
			switch (node.nodeName) {
				case "HTML":
				case "HEAD":
				case "BODY":
					clearContainerSparingly(node);
					detachDeletedInstance(node);
					continue;
				case "SCRIPT":
				case "STYLE": continue;
				case "LINK": if ("stylesheet" === node.rel.toLowerCase()) continue;
			}
			container.removeChild(node);
		}
	}
	function canHydrateInstance(instance, type, props, inRootOrSingleton) {
		for (; 1 === instance.nodeType;) {
			var anyProps = props;
			if (instance.nodeName.toLowerCase() !== type.toLowerCase()) {
				if (!inRootOrSingleton && ("INPUT" !== instance.nodeName || "hidden" !== instance.type)) break;
			} else if (!inRootOrSingleton) if ("input" === type && "hidden" === instance.type) {
				var name = null == anyProps.name ? null : "" + anyProps.name;
				if ("hidden" === anyProps.type && instance.getAttribute("name") === name) return instance;
			} else return instance;
			else if (!instance[internalHoistableMarker]) switch (type) {
				case "meta":
					if (!instance.hasAttribute("itemprop")) break;
					return instance;
				case "link":
					name = instance.getAttribute("rel");
					if ("stylesheet" === name && instance.hasAttribute("data-precedence")) break;
					else if (name !== anyProps.rel || instance.getAttribute("href") !== (null == anyProps.href || "" === anyProps.href ? null : anyProps.href) || instance.getAttribute("crossorigin") !== (null == anyProps.crossOrigin ? null : anyProps.crossOrigin) || instance.getAttribute("title") !== (null == anyProps.title ? null : anyProps.title)) break;
					return instance;
				case "style":
					if (instance.hasAttribute("data-precedence")) break;
					return instance;
				case "script":
					name = instance.getAttribute("src");
					if ((name !== (null == anyProps.src ? null : anyProps.src) || instance.getAttribute("type") !== (null == anyProps.type ? null : anyProps.type) || instance.getAttribute("crossorigin") !== (null == anyProps.crossOrigin ? null : anyProps.crossOrigin)) && name && instance.hasAttribute("async") && !instance.hasAttribute("itemprop")) break;
					return instance;
				default: return instance;
			}
			instance = getNextHydratable(instance.nextSibling);
			if (null === instance) break;
		}
		return null;
	}
	function canHydrateTextInstance(instance, text, inRootOrSingleton) {
		if ("" === text) return null;
		for (; 3 !== instance.nodeType;) {
			if ((1 !== instance.nodeType || "INPUT" !== instance.nodeName || "hidden" !== instance.type) && !inRootOrSingleton) return null;
			instance = getNextHydratable(instance.nextSibling);
			if (null === instance) return null;
		}
		return instance;
	}
	function canHydrateHydrationBoundary(instance, inRootOrSingleton) {
		for (; 8 !== instance.nodeType;) {
			if ((1 !== instance.nodeType || "INPUT" !== instance.nodeName || "hidden" !== instance.type) && !inRootOrSingleton) return null;
			instance = getNextHydratable(instance.nextSibling);
			if (null === instance) return null;
		}
		return instance;
	}
	function isSuspenseInstancePending(instance) {
		return "$?" === instance.data || "$~" === instance.data;
	}
	function isSuspenseInstanceFallback(instance) {
		return "$!" === instance.data || "$?" === instance.data && "loading" !== instance.ownerDocument.readyState;
	}
	function registerSuspenseInstanceRetry(instance, callback) {
		var ownerDocument = instance.ownerDocument;
		if ("$~" === instance.data) instance._reactRetry = callback;
		else if ("$?" !== instance.data || "loading" !== ownerDocument.readyState) callback();
		else {
			var listener = function() {
				callback();
				ownerDocument.removeEventListener("DOMContentLoaded", listener);
			};
			ownerDocument.addEventListener("DOMContentLoaded", listener);
			instance._reactRetry = listener;
		}
	}
	function getNextHydratable(node) {
		for (; null != node; node = node.nextSibling) {
			var nodeType = node.nodeType;
			if (1 === nodeType || 3 === nodeType) break;
			if (8 === nodeType) {
				nodeType = node.data;
				if ("$" === nodeType || "$!" === nodeType || "$?" === nodeType || "$~" === nodeType || "&" === nodeType || "F!" === nodeType || "F" === nodeType) break;
				if ("/$" === nodeType || "/&" === nodeType) return null;
			}
		}
		return node;
	}
	var previousHydratableOnEnteringScopedSingleton = null;
	function getNextHydratableInstanceAfterHydrationBoundary(hydrationInstance) {
		hydrationInstance = hydrationInstance.nextSibling;
		for (var depth = 0; hydrationInstance;) {
			if (8 === hydrationInstance.nodeType) {
				var data = hydrationInstance.data;
				if ("/$" === data || "/&" === data) {
					if (0 === depth) return getNextHydratable(hydrationInstance.nextSibling);
					depth--;
				} else "$" !== data && "$!" !== data && "$?" !== data && "$~" !== data && "&" !== data || depth++;
			}
			hydrationInstance = hydrationInstance.nextSibling;
		}
		return null;
	}
	function getParentHydrationBoundary(targetInstance) {
		targetInstance = targetInstance.previousSibling;
		for (var depth = 0; targetInstance;) {
			if (8 === targetInstance.nodeType) {
				var data = targetInstance.data;
				if ("$" === data || "$!" === data || "$?" === data || "$~" === data || "&" === data) {
					if (0 === depth) return targetInstance;
					depth--;
				} else "/$" !== data && "/&" !== data || depth++;
			}
			targetInstance = targetInstance.previousSibling;
		}
		return null;
	}
	function setFocusIfFocusable(node, focusOptions) {
		function handleFocus() {
			didFocus = !0;
		}
		if (node.ownerDocument.activeElement === node) return !0;
		var didFocus = !1;
		try {
			node.ownerDocument.addEventListener("focus", handleFocus, !0), (node.focus || HTMLElement.prototype.focus).call(node, focusOptions);
		} finally {
			node.ownerDocument.removeEventListener("focus", handleFocus, !0);
		}
		return didFocus;
	}
	function requestPostPaintCallback(callback) {
		localRequestAnimationFrame(function() {
			localRequestAnimationFrame(function(time) {
				return callback(time);
			});
		});
	}
	function resolveSingletonInstance(type, props, rootContainerInstance) {
		props = getOwnerDocumentFromRootContainer(rootContainerInstance);
		switch (type) {
			case "html":
				type = props.documentElement;
				if (!type) throw Error(formatProdErrorMessage(452));
				return type;
			case "head":
				type = props.head;
				if (!type) throw Error(formatProdErrorMessage(453));
				return type;
			case "body":
				type = props.body;
				if (!type) throw Error(formatProdErrorMessage(454));
				return type;
			default: throw Error(formatProdErrorMessage(451));
		}
	}
	function releaseSingletonInstance(instance, type, props) {
		for (var propKey in props) {
			var propValue = props[propKey];
			props.hasOwnProperty(propKey) && null != propValue && setProp(instance, type, propKey, null, emptyProps, propValue);
		}
		null != props.dangerouslySetInnerHTML && (instance.textContent = "");
		instance.onclick === noop$1 && (instance.onclick = null);
		detachDeletedInstance(instance);
	}
	function clearSingletonPreambleContribution(instance) {
		for (var attributes = instance.attributes; attributes.length;) instance.removeAttributeNode(attributes[0]);
		detachDeletedInstance(instance);
	}
	var preloadPropsMap = /* @__PURE__ */ new Map(), preconnectsSet = /* @__PURE__ */ new Set();
	function getHoistableRoot(container) {
		if ("function" === typeof container.getRootNode) {
			var rootNode = container.getRootNode();
			if (9 === rootNode.nodeType || 11 === rootNode.nodeType) return rootNode;
		}
		return 9 === container.nodeType ? container : container.ownerDocument;
	}
	var previousDispatcher = ReactDOMSharedInternals.d;
	ReactDOMSharedInternals.d = {
		f: flushSyncWork,
		r: requestFormReset,
		D: prefetchDNS,
		C: preconnect,
		L: preload,
		m: preloadModule,
		X: preinitScript,
		S: preinitStyle,
		M: preinitModuleScript
	};
	function flushSyncWork() {
		var previousWasRendering = previousDispatcher.f(), wasRendering = flushSyncWork$1();
		return previousWasRendering || wasRendering;
	}
	function requestFormReset(form) {
		var formInst = getInstanceFromNode(form);
		null !== formInst && 5 === formInst.tag && "form" === formInst.type ? requestFormReset$1(formInst) : previousDispatcher.r(form);
	}
	var globalDocument = "undefined" === typeof document ? null : document;
	function preconnectAs(rel, href, crossOrigin) {
		var ownerDocument = globalDocument;
		if (ownerDocument && "string" === typeof href && href) {
			var limitedEscapedHref = escapeSelectorAttributeValueInsideDoubleQuotes(href);
			limitedEscapedHref = "link[rel=\"" + rel + "\"][href=\"" + limitedEscapedHref + "\"]";
			"string" === typeof crossOrigin && (limitedEscapedHref += "[crossorigin=\"" + crossOrigin + "\"]");
			preconnectsSet.has(limitedEscapedHref) || (preconnectsSet.add(limitedEscapedHref), rel = {
				rel,
				crossOrigin,
				href
			}, null === ownerDocument.querySelector(limitedEscapedHref) && (href = ownerDocument.createElement("link"), setInitialProperties(href, "link", rel), markNodeAsHoistable(href), ownerDocument.head.appendChild(href)));
		}
	}
	function prefetchDNS(href) {
		previousDispatcher.D(href);
		preconnectAs("dns-prefetch", href, null);
	}
	function preconnect(href, crossOrigin) {
		previousDispatcher.C(href, crossOrigin);
		preconnectAs("preconnect", href, crossOrigin);
	}
	function preload(href, as, options) {
		previousDispatcher.L(href, as, options);
		var ownerDocument = globalDocument;
		if (ownerDocument && href && as) {
			var preloadSelector = "link[rel=\"preload\"][as=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(as) + "\"]";
			"image" === as ? options && options.imageSrcSet ? (preloadSelector += "[imagesrcset=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(options.imageSrcSet) + "\"]", "string" === typeof options.imageSizes && (preloadSelector += "[imagesizes=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(options.imageSizes) + "\"]")) : preloadSelector += "[href=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(href) + "\"]" : preloadSelector += "[href=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(href) + "\"]";
			var key = preloadSelector;
			switch (as) {
				case "style":
					key = getStyleKey(href);
					break;
				case "script": key = getScriptKey(href);
			}
			if (!(preloadPropsMap.has(key) || (href = assign({
				rel: "preload",
				href: "image" === as && options && options.imageSrcSet ? void 0 : href,
				as
			}, options), preloadPropsMap.set(key, href), null !== ownerDocument.querySelector(preloadSelector) || "style" === as && ownerDocument.querySelector(getStylesheetSelectorFromKey(key)) || "script" === as && ownerDocument.querySelector(getScriptSelectorFromKey(key))))) {
				var instance = ownerDocument.createElement("link");
				setInitialProperties(instance, "link", href);
				"style" === as && (instance[internalLoadPendingKey] = !0, instance.onload = instance.onerror = function() {
					clearPendingLoadOnNode(instance);
				});
				markNodeAsHoistable(instance);
				ownerDocument.head.appendChild(instance);
			}
		}
	}
	function preloadModule(href, options) {
		previousDispatcher.m(href, options);
		var ownerDocument = globalDocument;
		if (ownerDocument && href) {
			var as = options && "string" === typeof options.as ? options.as : "script", preloadSelector = "link[rel=\"modulepreload\"][as=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(as) + "\"][href=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(href) + "\"]", key = preloadSelector;
			switch (as) {
				case "audioworklet":
				case "paintworklet":
				case "serviceworker":
				case "sharedworker":
				case "worker":
				case "script": key = getScriptKey(href);
			}
			if (!preloadPropsMap.has(key) && (href = assign({
				rel: "modulepreload",
				href
			}, options), preloadPropsMap.set(key, href), null === ownerDocument.querySelector(preloadSelector))) {
				switch (as) {
					case "audioworklet":
					case "paintworklet":
					case "serviceworker":
					case "sharedworker":
					case "worker":
					case "script": if (ownerDocument.querySelector(getScriptSelectorFromKey(key))) return;
				}
				as = ownerDocument.createElement("link");
				setInitialProperties(as, "link", href);
				markNodeAsHoistable(as);
				ownerDocument.head.appendChild(as);
			}
		}
	}
	function preinitStyle(href, precedence, options) {
		previousDispatcher.S(href, precedence, options);
		var ownerDocument = globalDocument;
		if (ownerDocument && href) {
			var styles = getResourcesFromRoot(ownerDocument).hoistableStyles, key = getStyleKey(href);
			precedence = precedence || "default";
			var resource = styles.get(key);
			if (!resource) {
				var state = {
					loading: 0,
					preload: null
				};
				if (resource = ownerDocument.querySelector(getStylesheetSelectorFromKey(key))) state.loading = 5;
				else {
					href = assign({
						rel: "stylesheet",
						href,
						"data-precedence": precedence
					}, options);
					(options = preloadPropsMap.get(key)) && adoptPreloadPropsForStylesheet(href, options);
					var link = resource = ownerDocument.createElement("link");
					markNodeAsHoistable(link);
					setInitialProperties(link, "link", href);
					link._p = new Promise(function(resolve, reject) {
						link.onload = resolve;
						link.onerror = reject;
					});
					link.addEventListener("load", function() {
						state.loading |= 1;
					});
					link.addEventListener("error", function() {
						state.loading |= 2;
					});
					state.loading |= 4;
					insertStylesheet(resource, precedence, ownerDocument);
				}
				resource = {
					type: "stylesheet",
					instance: resource,
					count: 1,
					state
				};
				styles.set(key, resource);
			}
		}
	}
	function preinitScript(src, options) {
		previousDispatcher.X(src, options);
		var ownerDocument = globalDocument;
		if (ownerDocument && src) {
			var scripts = getResourcesFromRoot(ownerDocument).hoistableScripts, key = getScriptKey(src), resource = scripts.get(key);
			resource || (resource = ownerDocument.querySelector(getScriptSelectorFromKey(key)), resource || (src = assign({
				src,
				async: !0
			}, options), (options = preloadPropsMap.get(key)) && adoptPreloadPropsForScript(src, options), resource = ownerDocument.createElement("script"), markNodeAsHoistable(resource), setInitialProperties(resource, "link", src), ownerDocument.head.appendChild(resource)), resource = {
				type: "script",
				instance: resource,
				count: 1,
				state: null
			}, scripts.set(key, resource));
		}
	}
	function preinitModuleScript(src, options) {
		previousDispatcher.M(src, options);
		var ownerDocument = globalDocument;
		if (ownerDocument && src) {
			var scripts = getResourcesFromRoot(ownerDocument).hoistableScripts, key = getScriptKey(src), resource = scripts.get(key);
			resource || (resource = ownerDocument.querySelector(getScriptSelectorFromKey(key)), resource || (src = assign({
				src,
				async: !0,
				type: "module"
			}, options), (options = preloadPropsMap.get(key)) && adoptPreloadPropsForScript(src, options), resource = ownerDocument.createElement("script"), markNodeAsHoistable(resource), setInitialProperties(resource, "link", src), ownerDocument.head.appendChild(resource)), resource = {
				type: "script",
				instance: resource,
				count: 1,
				state: null
			}, scripts.set(key, resource));
		}
	}
	function getResource(type, currentProps, pendingProps, currentResource) {
		var JSCompiler_inline_result = (JSCompiler_inline_result = rootInstanceStackCursor.current) ? getHoistableRoot(JSCompiler_inline_result) : null;
		if (!JSCompiler_inline_result) throw Error(formatProdErrorMessage(446));
		switch (type) {
			case "meta":
			case "title": return null;
			case "style": return "string" === typeof pendingProps.precedence && "string" === typeof pendingProps.href ? (pendingProps = getStyleKey(pendingProps.href), currentProps = getResourcesFromRoot(JSCompiler_inline_result).hoistableStyles, currentResource = currentProps.get(pendingProps), currentResource || (currentResource = {
				type: "style",
				instance: null,
				count: 0,
				state: null
			}, currentProps.set(pendingProps, currentResource)), currentResource) : {
				type: "void",
				instance: null,
				count: 0,
				state: null
			};
			case "link":
				if ("stylesheet" === pendingProps.rel && "string" === typeof pendingProps.href && "string" === typeof pendingProps.precedence) {
					type = getStyleKey(pendingProps.href);
					var styles$268 = getResourcesFromRoot(JSCompiler_inline_result).hoistableStyles, resource$269 = styles$268.get(type);
					resource$269 || (JSCompiler_inline_result = JSCompiler_inline_result.ownerDocument || JSCompiler_inline_result, resource$269 = {
						type: "stylesheet",
						instance: null,
						count: 0,
						state: {
							loading: 0,
							preload: null
						}
					}, styles$268.set(type, resource$269), (styles$268 = JSCompiler_inline_result.querySelector(getStylesheetSelectorFromKey(type))) ? styles$268._p || (resource$269.instance = styles$268, resource$269.state.loading = 5) : (styles$268 = preloadPropsMap.get(type), styles$268 || (styles$268 = {
						rel: "preload",
						as: "style",
						href: pendingProps.href,
						crossOrigin: pendingProps.crossOrigin,
						integrity: pendingProps.integrity,
						media: pendingProps.media,
						hrefLang: pendingProps.hrefLang,
						referrerPolicy: pendingProps.referrerPolicy
					}, preloadPropsMap.set(type, styles$268)), preloadStylesheet(JSCompiler_inline_result, type, styles$268, resource$269.state)));
					if (currentProps && null === currentResource) throw Error(formatProdErrorMessage(528, ""));
					return resource$269;
				}
				if (currentProps && null !== currentResource) throw Error(formatProdErrorMessage(529, ""));
				return null;
			case "script": return currentProps = pendingProps.async, pendingProps = pendingProps.src, "string" === typeof pendingProps && currentProps && "function" !== typeof currentProps && "symbol" !== typeof currentProps ? (pendingProps = getScriptKey(pendingProps), currentProps = getResourcesFromRoot(JSCompiler_inline_result).hoistableScripts, currentResource = currentProps.get(pendingProps), currentResource || (currentResource = {
				type: "script",
				instance: null,
				count: 0,
				state: null
			}, currentProps.set(pendingProps, currentResource)), currentResource) : {
				type: "void",
				instance: null,
				count: 0,
				state: null
			};
			default: throw Error(formatProdErrorMessage(444, type));
		}
	}
	function getStyleKey(href) {
		return "href=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(href) + "\"";
	}
	function getStylesheetSelectorFromKey(key) {
		return "link[rel=\"stylesheet\"][" + key + "]";
	}
	function stylesheetPropsFromRawProps(rawProps) {
		return assign({}, rawProps, {
			"data-precedence": rawProps.precedence,
			precedence: null
		});
	}
	function preloadStylesheet(ownerDocument, key, preloadProps, state) {
		if (key = ownerDocument.querySelector("link[rel=\"preload\"][as=\"style\"][" + key + "]")) {
			if (!0 !== key[internalLoadPendingKey]) {
				state.loading = 1;
				return;
			}
		} else key = ownerDocument.createElement("link"), key[internalLoadPendingKey] = !0, key.onload = key.onerror = clearPendingLoadOnNode.bind(null, key), setInitialProperties(key, "link", preloadProps), markNodeAsHoistable(key), ownerDocument.head.appendChild(key);
		state.preload = key;
		key.addEventListener("load", function() {
			return state.loading |= 1;
		});
		key.addEventListener("error", function() {
			return state.loading |= 2;
		});
	}
	function getScriptKey(src) {
		return "[src=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(src) + "\"]";
	}
	function getScriptSelectorFromKey(key) {
		return "script[async]" + key;
	}
	function acquireResource(hoistableRoot, resource, props) {
		resource.count++;
		if (null === resource.instance) switch (resource.type) {
			case "style":
				var instance = hoistableRoot.querySelector("style[data-href~=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(props.href) + "\"]");
				if (instance) return resource.instance = instance, markNodeAsHoistable(instance), instance;
				var styleProps = assign({}, props, {
					"data-href": props.href,
					"data-precedence": props.precedence,
					href: null,
					precedence: null
				});
				instance = (hoistableRoot.ownerDocument || hoistableRoot).createElement("style");
				markNodeAsHoistable(instance);
				setInitialProperties(instance, "style", styleProps);
				insertStylesheet(instance, props.precedence, hoistableRoot);
				return resource.instance = instance;
			case "stylesheet":
				styleProps = getStyleKey(props.href);
				var instance$274 = hoistableRoot.querySelector(getStylesheetSelectorFromKey(styleProps));
				if (instance$274) return resource.state.loading |= 4, resource.instance = instance$274, markNodeAsHoistable(instance$274), instance$274;
				instance = stylesheetPropsFromRawProps(props);
				(styleProps = preloadPropsMap.get(styleProps)) && adoptPreloadPropsForStylesheet(instance, styleProps);
				instance$274 = (hoistableRoot.ownerDocument || hoistableRoot).createElement("link");
				markNodeAsHoistable(instance$274);
				var linkInstance = instance$274;
				linkInstance._p = new Promise(function(resolve, reject) {
					linkInstance.onload = resolve;
					linkInstance.onerror = reject;
				});
				setInitialProperties(instance$274, "link", instance);
				resource.state.loading |= 4;
				insertStylesheet(instance$274, props.precedence, hoistableRoot);
				return resource.instance = instance$274;
			case "script":
				instance$274 = getScriptKey(props.src);
				if (styleProps = hoistableRoot.querySelector(getScriptSelectorFromKey(instance$274))) return resource.instance = styleProps, markNodeAsHoistable(styleProps), styleProps;
				instance = props;
				if (styleProps = preloadPropsMap.get(instance$274)) instance = assign({}, props), adoptPreloadPropsForScript(instance, styleProps);
				hoistableRoot = hoistableRoot.ownerDocument || hoistableRoot;
				styleProps = hoistableRoot.createElement("script");
				markNodeAsHoistable(styleProps);
				setInitialProperties(styleProps, "link", instance);
				hoistableRoot.head.appendChild(styleProps);
				return resource.instance = styleProps;
			case "void": return null;
			default: throw Error(formatProdErrorMessage(443, resource.type));
		}
		else "stylesheet" === resource.type && 0 === (resource.state.loading & 4) && (instance = resource.instance, resource.state.loading |= 4, insertStylesheet(instance, props.precedence, hoistableRoot));
		return resource.instance;
	}
	function insertStylesheet(instance, precedence, root) {
		for (var nodes = root.querySelectorAll("link[rel=\"stylesheet\"][data-precedence],style[data-precedence]"), last = nodes.length ? nodes[nodes.length - 1] : null, prior = last, i = 0; i < nodes.length; i++) {
			var node = nodes[i];
			if (node.dataset.precedence === precedence) prior = node;
			else if (prior !== last) break;
		}
		prior ? prior.parentNode.insertBefore(instance, prior.nextSibling) : (precedence = 9 === root.nodeType ? root.head : root, precedence.insertBefore(instance, precedence.firstChild));
	}
	function adoptPreloadPropsForStylesheet(stylesheetProps, preloadProps) {
		stylesheetProps.crossOrigin ??= preloadProps.crossOrigin;
		stylesheetProps.referrerPolicy ??= preloadProps.referrerPolicy;
		stylesheetProps.title ??= preloadProps.title;
	}
	function adoptPreloadPropsForScript(scriptProps, preloadProps) {
		scriptProps.crossOrigin ??= preloadProps.crossOrigin;
		scriptProps.referrerPolicy ??= preloadProps.referrerPolicy;
		scriptProps.integrity ??= preloadProps.integrity;
	}
	var tagCaches = null;
	function getHydratableHoistableCache(type, keyAttribute, ownerDocument) {
		if (null === tagCaches) {
			var cache = /* @__PURE__ */ new Map();
			var caches = tagCaches = /* @__PURE__ */ new Map();
			caches.set(ownerDocument, cache);
		} else caches = tagCaches, cache = caches.get(ownerDocument), cache || (cache = /* @__PURE__ */ new Map(), caches.set(ownerDocument, cache));
		if (cache.has(type)) return cache;
		cache.set(type, null);
		ownerDocument = ownerDocument.getElementsByTagName(type);
		for (caches = 0; caches < ownerDocument.length; caches++) {
			var node = ownerDocument[caches];
			if (!(node[internalHoistableMarker] || node[internalInstanceKey] || "link" === type && "stylesheet" === node.getAttribute("rel")) && "http://www.w3.org/2000/svg" !== node.namespaceURI) {
				var nodeKey = node.getAttribute(keyAttribute) || "";
				nodeKey = type + nodeKey;
				var existing = cache.get(nodeKey);
				existing ? existing.push(node) : cache.set(nodeKey, [node]);
			}
		}
		return cache;
	}
	function mountHoistable(hoistableRoot, type, instance) {
		hoistableRoot = hoistableRoot.ownerDocument || hoistableRoot;
		hoistableRoot.head.insertBefore(instance, "title" === type ? hoistableRoot.querySelector("head > title") : null);
	}
	function isHostHoistableType(type, props, hostContext) {
		if (1 === hostContext || null != props.itemProp) return !1;
		switch (type) {
			case "meta":
			case "title": return !0;
			case "style":
				if ("string" !== typeof props.precedence || "string" !== typeof props.href || "" === props.href) break;
				return !0;
			case "link":
				if ("string" !== typeof props.rel || "string" !== typeof props.href || "" === props.href || props.onLoad || props.onError) break;
				switch (props.rel) {
					case "stylesheet": return type = props.disabled, "string" === typeof props.precedence && null == type;
					default: return !0;
				}
			case "script": if (props.async && "function" !== typeof props.async && "symbol" !== typeof props.async && !props.onLoad && !props.onError && props.src && "string" === typeof props.src) return !0;
		}
		return !1;
	}
	function maySuspendCommit(type, props) {
		return "img" === type && null != props.src && "" !== props.src && null == props.onLoad && "lazy" !== props.loading;
	}
	function preloadResource(resource) {
		return "stylesheet" === resource.type && 0 === (resource.state.loading & 3) ? !1 : !0;
	}
	function estimateImageBytes(instance) {
		return (instance.width || 100) * (instance.height || 100) * ("number" === typeof devicePixelRatio ? devicePixelRatio : 1) * .25;
	}
	function suspendInstance(state, instance) {
		"function" === typeof instance.decode && (state.imgCount++, instance.complete || (state.imgBytes += estimateImageBytes(instance), state.suspenseyImages.push(instance)), state = onUnsuspendImg.bind(state), instance.decode().then(state, state));
	}
	function suspendResource(state, hoistableRoot, resource, props) {
		if ("stylesheet" === resource.type && ("string" !== typeof props.media || !1 !== matchMedia(props.media).matches) && 0 === (resource.state.loading & 4)) {
			if (null === resource.instance) {
				var key = getStyleKey(props.href), instance = hoistableRoot.querySelector(getStylesheetSelectorFromKey(key));
				if (instance) {
					hoistableRoot = instance._p;
					null !== hoistableRoot && "object" === typeof hoistableRoot && "function" === typeof hoistableRoot.then && (state.count++, state = onUnsuspend.bind(state), hoistableRoot.then(state, state));
					resource.state.loading |= 4;
					resource.instance = instance;
					markNodeAsHoistable(instance);
					return;
				}
				instance = hoistableRoot.ownerDocument || hoistableRoot;
				props = stylesheetPropsFromRawProps(props);
				(key = preloadPropsMap.get(key)) && adoptPreloadPropsForStylesheet(props, key);
				instance = instance.createElement("link");
				markNodeAsHoistable(instance);
				var linkInstance = instance;
				linkInstance._p = new Promise(function(resolve, reject) {
					linkInstance.onload = resolve;
					linkInstance.onerror = reject;
				});
				setInitialProperties(instance, "link", props);
				resource.instance = instance;
			}
			null === state.stylesheets && (state.stylesheets = /* @__PURE__ */ new Map());
			state.stylesheets.set(resource, hoistableRoot);
			(hoistableRoot = resource.state.preload) && 0 === (resource.state.loading & 3) && (state.count++, resource = onUnsuspend.bind(state), hoistableRoot.addEventListener("load", resource), hoistableRoot.addEventListener("error", resource));
		}
	}
	var estimatedBytesWithinLimit = 0;
	function waitForCommitToBeReady(state, timeoutOffset) {
		state.stylesheets && 0 === state.count && insertSuspendedStylesheets(state, state.stylesheets);
		return 0 < state.count || 0 < state.imgCount ? function(commit) {
			var stylesheetTimer = setTimeout(function() {
				state.stylesheets && insertSuspendedStylesheets(state, state.stylesheets);
				if (state.unsuspend) {
					var unsuspend = state.unsuspend;
					state.unsuspend = null;
					unsuspend();
				}
			}, 6e4 + timeoutOffset);
			0 < state.imgBytes && 0 === estimatedBytesWithinLimit && (estimatedBytesWithinLimit = 62500 * estimateBandwidth());
			var imgTimer = setTimeout(function() {
				state.waitingForImages = !1;
				if (0 === state.count && (state.stylesheets && insertSuspendedStylesheets(state, state.stylesheets), state.unsuspend)) {
					var unsuspend = state.unsuspend;
					state.unsuspend = null;
					unsuspend();
				}
			}, (state.imgBytes > estimatedBytesWithinLimit ? 50 : 800) + timeoutOffset);
			state.unsuspend = commit;
			return function() {
				state.unsuspend = null;
				clearTimeout(stylesheetTimer);
				clearTimeout(imgTimer);
			};
		} : null;
	}
	function checkIfFullyUnsuspended(state) {
		if (0 === state.count && (0 === state.imgCount || !state.waitingForImages)) {
			if (state.stylesheets) insertSuspendedStylesheets(state, state.stylesheets);
			else if (state.unsuspend) {
				var unsuspend = state.unsuspend;
				state.unsuspend = null;
				unsuspend();
			}
		}
	}
	function onUnsuspend() {
		this.count--;
		checkIfFullyUnsuspended(this);
	}
	function onUnsuspendImg() {
		this.imgCount--;
		checkIfFullyUnsuspended(this);
	}
	var precedencesByRoot = null;
	function insertSuspendedStylesheets(state, resources) {
		state.stylesheets = null;
		null !== state.unsuspend && (state.count++, precedencesByRoot = /* @__PURE__ */ new Map(), resources.forEach(insertStylesheetIntoRoot, state), precedencesByRoot = null, onUnsuspend.call(state));
	}
	function insertStylesheetIntoRoot(root, resource) {
		if (!(resource.state.loading & 4)) {
			var precedences = precedencesByRoot.get(root);
			if (precedences) var last = precedences.get(null);
			else {
				precedences = /* @__PURE__ */ new Map();
				precedencesByRoot.set(root, precedences);
				for (var nodes = root.querySelectorAll("link[data-precedence],style[data-precedence]"), i = 0; i < nodes.length; i++) {
					var node = nodes[i];
					if ("LINK" === node.nodeName || "not all" !== node.getAttribute("media")) precedences.set(node.dataset.precedence, node), last = node;
				}
				last && precedences.set(null, last);
			}
			nodes = resource.instance;
			node = nodes.getAttribute("data-precedence");
			i = precedences.get(node) || last;
			i === last && precedences.set(null, nodes);
			precedences.set(node, nodes);
			this.count++;
			last = onUnsuspend.bind(this);
			nodes.addEventListener("load", last);
			nodes.addEventListener("error", last);
			i ? i.parentNode.insertBefore(nodes, i.nextSibling) : (root = 9 === root.nodeType ? root.head : root, root.insertBefore(nodes, root.firstChild));
			resource.state.loading |= 4;
		}
	}
	var HostTransitionContext = {
		$$typeof: REACT_CONTEXT_TYPE,
		Provider: null,
		Consumer: null,
		_currentValue: sharedNotPendingObject,
		_currentValue2: sharedNotPendingObject,
		_threadCount: 0
	};
	function FiberRootNode(containerInfo, tag, hydrate, identifierPrefix, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator, formState) {
		this.tag = 1;
		this.containerInfo = containerInfo;
		this.pingCache = this.current = this.pendingChildren = null;
		this.timeoutHandle = -1;
		this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null;
		this.callbackPriority = 0;
		this.expirationTimes = createLaneMap(-1);
		this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0;
		this.entanglements = createLaneMap(0);
		this.hiddenUpdates = createLaneMap(null);
		this.identifierPrefix = identifierPrefix;
		this.onUncaughtError = onUncaughtError;
		this.onCaughtError = onCaughtError;
		this.onRecoverableError = onRecoverableError;
		this.pooledCache = null;
		this.pooledCacheLanes = 0;
		this.formState = formState;
		this.transitionTypes = null;
		this.incompleteTransitions = /* @__PURE__ */ new Map();
	}
	function createFiberRoot(containerInfo, tag, hydrate, initialChildren, hydrationCallbacks, isStrictMode, identifierPrefix, formState, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator) {
		containerInfo = new FiberRootNode(containerInfo, tag, hydrate, identifierPrefix, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator, formState);
		tag = 1;
		!0 === isStrictMode && (tag |= 24);
		isStrictMode = createFiberImplClass(3, null, null, tag);
		containerInfo.current = isStrictMode;
		isStrictMode.stateNode = containerInfo;
		tag = createCache();
		tag.refCount++;
		containerInfo.pooledCache = tag;
		tag.refCount++;
		isStrictMode.memoizedState = {
			element: initialChildren,
			isDehydrated: hydrate,
			cache: tag
		};
		initializeUpdateQueue(isStrictMode);
		return containerInfo;
	}
	function getContextForSubtree(parentComponent) {
		if (!parentComponent) return emptyContextObject;
		parentComponent = emptyContextObject;
		return parentComponent;
	}
	function updateContainerImpl(rootFiber, lane, element, container, parentComponent, callback) {
		parentComponent = getContextForSubtree(parentComponent);
		null === container.context ? container.context = parentComponent : container.pendingContext = parentComponent;
		container = createUpdate(lane);
		container.payload = { element };
		callback = void 0 === callback ? null : callback;
		null !== callback && (container.callback = callback);
		element = enqueueUpdate(rootFiber, container, lane);
		null !== element && (scheduleUpdateOnFiber(element, rootFiber, lane), entangleTransitions(element, rootFiber, lane));
	}
	function markRetryLaneImpl(fiber, retryLane) {
		fiber = fiber.memoizedState;
		if (null !== fiber && null !== fiber.dehydrated) {
			var a = fiber.retryLane;
			fiber.retryLane = 0 !== a && a < retryLane ? a : retryLane;
		}
	}
	function markRetryLaneIfNotHydrated(fiber, retryLane) {
		markRetryLaneImpl(fiber, retryLane);
		(fiber = fiber.alternate) && markRetryLaneImpl(fiber, retryLane);
	}
	function attemptContinuousHydration(fiber) {
		if (13 === fiber.tag || 31 === fiber.tag) {
			var root = enqueueConcurrentRenderForLane(fiber, 67108864);
			null !== root && scheduleUpdateOnFiber(root, fiber, 67108864);
			markRetryLaneIfNotHydrated(fiber, 67108864);
		}
	}
	function attemptHydrationAtCurrentPriority(fiber) {
		if (13 === fiber.tag || 31 === fiber.tag) {
			var lane = requestUpdateLane();
			lane = getBumpedLaneForHydrationByLane(lane);
			var root = enqueueConcurrentRenderForLane(fiber, lane);
			null !== root && scheduleUpdateOnFiber(root, fiber, lane);
			markRetryLaneIfNotHydrated(fiber, lane);
		}
	}
	var _enabled = !0;
	function dispatchDiscreteEvent(domEventName, eventSystemFlags, container, nativeEvent) {
		var prevTransition = ReactSharedInternals.T;
		ReactSharedInternals.T = null;
		var previousPriority = ReactDOMSharedInternals.p;
		try {
			ReactDOMSharedInternals.p = 2, dispatchEvent(domEventName, eventSystemFlags, container, nativeEvent);
		} finally {
			ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = prevTransition;
		}
	}
	function dispatchContinuousEvent(domEventName, eventSystemFlags, container, nativeEvent) {
		var prevTransition = ReactSharedInternals.T;
		ReactSharedInternals.T = null;
		var previousPriority = ReactDOMSharedInternals.p;
		try {
			ReactDOMSharedInternals.p = 8, dispatchEvent(domEventName, eventSystemFlags, container, nativeEvent);
		} finally {
			ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = prevTransition;
		}
	}
	function dispatchEvent(domEventName, eventSystemFlags, targetContainer, nativeEvent) {
		if (_enabled) {
			var blockedOn = findInstanceBlockingEvent(nativeEvent);
			if (null === blockedOn) dispatchEventForPluginEventSystem(domEventName, eventSystemFlags, nativeEvent, return_targetInst, targetContainer), clearIfContinuousEvent(domEventName, nativeEvent);
			else if (queueIfContinuousEvent(blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent)) nativeEvent.stopPropagation();
			else if (clearIfContinuousEvent(domEventName, nativeEvent), eventSystemFlags & 4 && -1 < discreteReplayableEvents.indexOf(domEventName)) {
				for (; null !== blockedOn;) {
					var fiber = getInstanceFromNode(blockedOn);
					if (null !== fiber) switch (fiber.tag) {
						case 3:
							fiber = fiber.stateNode;
							if (fiber.current.memoizedState.isDehydrated) {
								var lanes = getHighestPriorityLanes(fiber.pendingLanes);
								if (0 !== lanes) {
									var root = fiber;
									root.pendingLanes |= 2;
									for (root.entangledLanes |= 2; lanes;) {
										var lane = 1 << 31 - clz32(lanes);
										root.entanglements[1] |= lane;
										lanes &= ~lane;
									}
									ensureRootIsScheduled(fiber);
									0 === (executionContext & 6) && (workInProgressRootRenderTargetTime = now() + 500, flushSyncWorkAcrossRoots_impl(0, !1));
								}
							}
							break;
						case 31:
						case 13: root = enqueueConcurrentRenderForLane(fiber, 2), null !== root && scheduleUpdateOnFiber(root, fiber, 2), flushSyncWork$1(), markRetryLaneIfNotHydrated(fiber, 2);
					}
					fiber = findInstanceBlockingEvent(nativeEvent);
					null === fiber && dispatchEventForPluginEventSystem(domEventName, eventSystemFlags, nativeEvent, return_targetInst, targetContainer);
					if (fiber === blockedOn) break;
					blockedOn = fiber;
				}
				null !== blockedOn && nativeEvent.stopPropagation();
			} else dispatchEventForPluginEventSystem(domEventName, eventSystemFlags, nativeEvent, null, targetContainer);
		}
	}
	function findInstanceBlockingEvent(nativeEvent) {
		nativeEvent = getEventTarget(nativeEvent);
		return findInstanceBlockingTarget(nativeEvent);
	}
	var return_targetInst = null;
	function findInstanceBlockingTarget(targetNode) {
		return_targetInst = null;
		targetNode = getClosestInstanceFromNode(targetNode);
		if (null !== targetNode) {
			var nearestMounted = getNearestMountedFiber(targetNode);
			if (null === nearestMounted) targetNode = null;
			else {
				var tag = nearestMounted.tag;
				if (13 === tag) {
					targetNode = getSuspenseInstanceFromFiber(nearestMounted);
					if (null !== targetNode) return targetNode;
					targetNode = null;
				} else if (31 === tag) {
					targetNode = getActivityInstanceFromFiber(nearestMounted);
					if (null !== targetNode) return targetNode;
					targetNode = null;
				} else if (3 === tag) {
					if (nearestMounted.stateNode.current.memoizedState.isDehydrated) return 3 === nearestMounted.tag ? nearestMounted.stateNode.containerInfo : null;
					targetNode = null;
				} else nearestMounted !== targetNode && (targetNode = null);
			}
		}
		return_targetInst = targetNode;
		return null;
	}
	function getEventPriority(domEventName) {
		switch (domEventName) {
			case "beforetoggle":
			case "cancel":
			case "click":
			case "close":
			case "contextmenu":
			case "copy":
			case "cut":
			case "auxclick":
			case "dblclick":
			case "dragend":
			case "dragstart":
			case "drop":
			case "focusin":
			case "focusout":
			case "input":
			case "invalid":
			case "keydown":
			case "keypress":
			case "keyup":
			case "mousedown":
			case "mouseup":
			case "paste":
			case "pause":
			case "play":
			case "pointercancel":
			case "pointerdown":
			case "pointerup":
			case "ratechange":
			case "reset":
			case "seeked":
			case "submit":
			case "toggle":
			case "touchcancel":
			case "touchend":
			case "touchstart":
			case "volumechange":
			case "change":
			case "selectionchange":
			case "textInput":
			case "compositionstart":
			case "compositionend":
			case "compositionupdate":
			case "beforeblur":
			case "afterblur":
			case "beforeinput":
			case "blur":
			case "fullscreenchange":
			case "fullscreenerror":
			case "focus":
			case "hashchange":
			case "popstate":
			case "select":
			case "selectstart": return 2;
			case "drag":
			case "dragenter":
			case "dragexit":
			case "dragleave":
			case "dragover":
			case "mousemove":
			case "mouseout":
			case "mouseover":
			case "pointermove":
			case "pointerout":
			case "pointerover":
			case "resize":
			case "scroll":
			case "touchmove":
			case "wheel":
			case "mouseenter":
			case "mouseleave":
			case "pointerenter":
			case "pointerleave": return 8;
			case "message": switch (getCurrentPriorityLevel()) {
				case ImmediatePriority: return 2;
				case UserBlockingPriority: return 8;
				case NormalPriority$1:
				case LowPriority: return 32;
				case IdlePriority: return 268435456;
				default: return 32;
			}
			default: return 32;
		}
	}
	var hasScheduledReplayAttempt = !1, queuedFocus = null, queuedDrag = null, queuedMouse = null, queuedPointers = /* @__PURE__ */ new Map(), queuedPointerCaptures = /* @__PURE__ */ new Map(), queuedExplicitHydrationTargets = [], discreteReplayableEvents = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");
	function clearIfContinuousEvent(domEventName, nativeEvent) {
		switch (domEventName) {
			case "focusin":
			case "focusout":
				queuedFocus = null;
				break;
			case "dragenter":
			case "dragleave":
				queuedDrag = null;
				break;
			case "mouseover":
			case "mouseout":
				queuedMouse = null;
				break;
			case "pointerover":
			case "pointerout":
				queuedPointers.delete(nativeEvent.pointerId);
				break;
			case "gotpointercapture":
			case "lostpointercapture": queuedPointerCaptures.delete(nativeEvent.pointerId);
		}
	}
	function accumulateOrCreateContinuousQueuedReplayableEvent(existingQueuedEvent, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent) {
		if (null === existingQueuedEvent || existingQueuedEvent.nativeEvent !== nativeEvent) return existingQueuedEvent = {
			blockedOn,
			domEventName,
			eventSystemFlags,
			nativeEvent,
			targetContainers: [targetContainer]
		}, null !== blockedOn && (blockedOn = getInstanceFromNode(blockedOn), null !== blockedOn && attemptContinuousHydration(blockedOn)), existingQueuedEvent;
		existingQueuedEvent.eventSystemFlags |= eventSystemFlags;
		blockedOn = existingQueuedEvent.targetContainers;
		null !== targetContainer && -1 === blockedOn.indexOf(targetContainer) && blockedOn.push(targetContainer);
		return existingQueuedEvent;
	}
	function queueIfContinuousEvent(blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent) {
		switch (domEventName) {
			case "focusin": return queuedFocus = accumulateOrCreateContinuousQueuedReplayableEvent(queuedFocus, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent), !0;
			case "dragenter": return queuedDrag = accumulateOrCreateContinuousQueuedReplayableEvent(queuedDrag, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent), !0;
			case "mouseover": return queuedMouse = accumulateOrCreateContinuousQueuedReplayableEvent(queuedMouse, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent), !0;
			case "pointerover":
				var pointerId = nativeEvent.pointerId;
				queuedPointers.set(pointerId, accumulateOrCreateContinuousQueuedReplayableEvent(queuedPointers.get(pointerId) || null, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent));
				return !0;
			case "gotpointercapture": return pointerId = nativeEvent.pointerId, queuedPointerCaptures.set(pointerId, accumulateOrCreateContinuousQueuedReplayableEvent(queuedPointerCaptures.get(pointerId) || null, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent)), !0;
		}
		return !1;
	}
	function attemptExplicitHydrationTarget(queuedTarget) {
		var targetInst = getClosestInstanceFromNode(queuedTarget.target);
		if (null !== targetInst) {
			var nearestMounted = getNearestMountedFiber(targetInst);
			if (null !== nearestMounted) {
				if (targetInst = nearestMounted.tag, 13 === targetInst) {
					if (targetInst = getSuspenseInstanceFromFiber(nearestMounted), null !== targetInst) {
						queuedTarget.blockedOn = targetInst;
						runWithPriority(queuedTarget.priority, function() {
							attemptHydrationAtCurrentPriority(nearestMounted);
						});
						return;
					}
				} else if (31 === targetInst) {
					if (targetInst = getActivityInstanceFromFiber(nearestMounted), null !== targetInst) {
						queuedTarget.blockedOn = targetInst;
						runWithPriority(queuedTarget.priority, function() {
							attemptHydrationAtCurrentPriority(nearestMounted);
						});
						return;
					}
				} else if (3 === targetInst && nearestMounted.stateNode.current.memoizedState.isDehydrated) {
					queuedTarget.blockedOn = 3 === nearestMounted.tag ? nearestMounted.stateNode.containerInfo : null;
					return;
				}
			}
		}
		queuedTarget.blockedOn = null;
	}
	function attemptReplayContinuousQueuedEvent(queuedEvent) {
		if (null !== queuedEvent.blockedOn) return !1;
		for (var targetContainers = queuedEvent.targetContainers; 0 < targetContainers.length;) {
			var nextBlockedOn = findInstanceBlockingEvent(queuedEvent.nativeEvent);
			if (null === nextBlockedOn) {
				nextBlockedOn = queuedEvent.nativeEvent;
				var nativeEventClone = new nextBlockedOn.constructor(nextBlockedOn.type, nextBlockedOn);
				currentReplayingEvent = nativeEventClone;
				nextBlockedOn.target.dispatchEvent(nativeEventClone);
				currentReplayingEvent = null;
			} else return targetContainers = getInstanceFromNode(nextBlockedOn), null !== targetContainers && attemptContinuousHydration(targetContainers), queuedEvent.blockedOn = nextBlockedOn, !1;
			targetContainers.shift();
		}
		return !0;
	}
	function attemptReplayContinuousQueuedEventInMap(queuedEvent, key, map) {
		attemptReplayContinuousQueuedEvent(queuedEvent) && map.delete(key);
	}
	function replayUnblockedEvents() {
		hasScheduledReplayAttempt = !1;
		null !== queuedFocus && attemptReplayContinuousQueuedEvent(queuedFocus) && (queuedFocus = null);
		null !== queuedDrag && attemptReplayContinuousQueuedEvent(queuedDrag) && (queuedDrag = null);
		null !== queuedMouse && attemptReplayContinuousQueuedEvent(queuedMouse) && (queuedMouse = null);
		queuedPointers.forEach(attemptReplayContinuousQueuedEventInMap);
		queuedPointerCaptures.forEach(attemptReplayContinuousQueuedEventInMap);
	}
	function scheduleCallbackIfUnblocked(queuedEvent, unblocked) {
		queuedEvent.blockedOn === unblocked && (queuedEvent.blockedOn = null, hasScheduledReplayAttempt || (hasScheduledReplayAttempt = !0, Scheduler.unstable_scheduleCallback(Scheduler.unstable_NormalPriority, replayUnblockedEvents)));
	}
	var lastScheduledReplayQueue = null;
	function scheduleReplayQueueIfNeeded(formReplayingQueue) {
		lastScheduledReplayQueue !== formReplayingQueue && (lastScheduledReplayQueue = formReplayingQueue, Scheduler.unstable_scheduleCallback(Scheduler.unstable_NormalPriority, function() {
			lastScheduledReplayQueue === formReplayingQueue && (lastScheduledReplayQueue = null);
			for (var i = 0; i < formReplayingQueue.length; i += 3) {
				var form = formReplayingQueue[i], submitterOrAction = formReplayingQueue[i + 1], formData = formReplayingQueue[i + 2];
				if ("function" !== typeof submitterOrAction) if (null === findInstanceBlockingTarget(submitterOrAction || form)) continue;
				else break;
				var formInst = getInstanceFromNode(form);
				null !== formInst && (formReplayingQueue.splice(i, 3), i -= 3, startHostTransition(formInst, {
					pending: !0,
					data: formData,
					method: form.method,
					action: submitterOrAction
				}, submitterOrAction, formData));
			}
		}));
	}
	function retryIfBlockedOn(unblocked) {
		function unblock(queuedEvent) {
			return scheduleCallbackIfUnblocked(queuedEvent, unblocked);
		}
		null !== queuedFocus && scheduleCallbackIfUnblocked(queuedFocus, unblocked);
		null !== queuedDrag && scheduleCallbackIfUnblocked(queuedDrag, unblocked);
		null !== queuedMouse && scheduleCallbackIfUnblocked(queuedMouse, unblocked);
		queuedPointers.forEach(unblock);
		queuedPointerCaptures.forEach(unblock);
		for (var i = 0; i < queuedExplicitHydrationTargets.length; i++) {
			var queuedTarget = queuedExplicitHydrationTargets[i];
			queuedTarget.blockedOn === unblocked && (queuedTarget.blockedOn = null);
		}
		for (; 0 < queuedExplicitHydrationTargets.length && (i = queuedExplicitHydrationTargets[0], null === i.blockedOn);) attemptExplicitHydrationTarget(i), null === i.blockedOn && queuedExplicitHydrationTargets.shift();
		i = (unblocked.ownerDocument || unblocked).$$reactFormReplay;
		if (null != i) for (queuedTarget = 0; queuedTarget < i.length; queuedTarget += 3) {
			var form = i[queuedTarget], submitterOrAction = i[queuedTarget + 1], formProps = form[internalPropsKey] || null;
			if ("function" === typeof submitterOrAction) formProps || scheduleReplayQueueIfNeeded(i);
			else if (formProps) {
				var action = null;
				if (submitterOrAction && submitterOrAction.hasAttribute("formAction")) {
					if (form = submitterOrAction, formProps = submitterOrAction[internalPropsKey] || null) action = formProps.formAction;
					else if (null !== findInstanceBlockingTarget(form)) continue;
				} else action = formProps.action;
				"function" === typeof action ? i[queuedTarget + 1] = action : (i.splice(queuedTarget, 3), queuedTarget -= 3);
				scheduleReplayQueueIfNeeded(i);
			}
		}
	}
	function defaultOnDefaultTransitionIndicator() {
		function handleNavigate(event) {
			event.canIntercept && "react-transition" === event.info && event.intercept({
				handler: function() {
					return new Promise(function(resolve) {
						return pendingResolve = resolve;
					});
				},
				focusReset: "manual",
				scroll: "manual"
			});
		}
		function handleNavigateComplete() {
			null !== pendingResolve && (pendingResolve(), pendingResolve = null);
			isCancelled || setTimeout(startFakeNavigation, 20);
		}
		function startFakeNavigation() {
			if (!isCancelled && !navigation.transition) {
				var currentEntry = navigation.currentEntry;
				currentEntry && null != currentEntry.url && navigation.navigate(currentEntry.url, {
					state: currentEntry.getState(),
					info: "react-transition",
					history: "replace"
				});
			}
		}
		if ("object" === typeof navigation) {
			var isCancelled = !1, pendingResolve = null;
			navigation.addEventListener("navigate", handleNavigate);
			navigation.addEventListener("navigatesuccess", handleNavigateComplete);
			navigation.addEventListener("navigateerror", handleNavigateComplete);
			setTimeout(startFakeNavigation, 100);
			return function() {
				isCancelled = !0;
				navigation.removeEventListener("navigate", handleNavigate);
				navigation.removeEventListener("navigatesuccess", handleNavigateComplete);
				navigation.removeEventListener("navigateerror", handleNavigateComplete);
				null !== pendingResolve && (pendingResolve(), pendingResolve = null);
			};
		}
	}
	function ReactDOMRoot(internalRoot) {
		this._internalRoot = internalRoot;
	}
	ReactDOMHydrationRoot.prototype.render = ReactDOMRoot.prototype.render = function(children) {
		var root = this._internalRoot;
		if (null === root) throw Error(formatProdErrorMessage(409));
		updateContainerImpl(root.current, requestUpdateLane(), children, root, null, null);
	};
	ReactDOMHydrationRoot.prototype.unmount = ReactDOMRoot.prototype.unmount = function() {
		var root = this._internalRoot;
		if (null !== root) {
			this._internalRoot = null;
			var container = root.containerInfo;
			updateContainerImpl(root.current, 2, null, root, null, null);
			flushSyncWork$1();
			container[internalContainerInstanceKey] = null;
		}
	};
	function ReactDOMHydrationRoot(internalRoot) {
		this._internalRoot = internalRoot;
	}
	ReactDOMHydrationRoot.prototype.unstable_scheduleHydration = function(target) {
		if (target) {
			var updatePriority = resolveUpdatePriority();
			target = {
				blockedOn: null,
				target,
				priority: updatePriority
			};
			for (var i = 0; i < queuedExplicitHydrationTargets.length && 0 !== updatePriority && updatePriority < queuedExplicitHydrationTargets[i].priority; i++);
			queuedExplicitHydrationTargets.splice(i, 0, target);
			0 === i && attemptExplicitHydrationTarget(target);
		}
	};
	var isomorphicReactPackageVersion$jscomp$inline_2043 = React.version;
	if ("19.3.1" !== isomorphicReactPackageVersion$jscomp$inline_2043) throw Error(formatProdErrorMessage(527, isomorphicReactPackageVersion$jscomp$inline_2043, "19.3.1"));
	ReactDOMSharedInternals.findDOMNode = function(componentOrElement) {
		var fiber = componentOrElement._reactInternals;
		if (void 0 === fiber) {
			if ("function" === typeof componentOrElement.render) throw Error(formatProdErrorMessage(188));
			componentOrElement = Object.keys(componentOrElement).join(",");
			throw Error(formatProdErrorMessage(268, componentOrElement));
		}
		componentOrElement = findCurrentFiberUsingSlowPath(fiber);
		componentOrElement = null !== componentOrElement ? findCurrentHostFiberImpl(componentOrElement) : null;
		componentOrElement = null === componentOrElement ? null : componentOrElement.stateNode;
		return componentOrElement;
	};
	var internals$jscomp$inline_2586 = {
		bundleType: 0,
		version: "19.3.1",
		rendererPackageName: "react-dom",
		currentDispatcherRef: ReactSharedInternals,
		reconcilerVersion: "19.3.1"
	};
	if ("undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__) {
		var hook$jscomp$inline_2587 = __REACT_DEVTOOLS_GLOBAL_HOOK__;
		if (!hook$jscomp$inline_2587.isDisabled && hook$jscomp$inline_2587.supportsFiber) try {
			rendererID = hook$jscomp$inline_2587.inject(internals$jscomp$inline_2586), injectedHook = hook$jscomp$inline_2587;
		} catch (err) {}
	}
	exports.createRoot = function(container, options) {
		if (!isValidContainer(container)) throw Error(formatProdErrorMessage(299));
		var isStrictMode = !1, identifierPrefix = "", onUncaughtError = defaultOnUncaughtError, onCaughtError = defaultOnCaughtError, onRecoverableError = defaultOnRecoverableError;
		null !== options && void 0 !== options && (!0 === options.unstable_strictMode && (isStrictMode = !0), void 0 !== options.identifierPrefix && (identifierPrefix = options.identifierPrefix), void 0 !== options.onUncaughtError && (onUncaughtError = options.onUncaughtError), void 0 !== options.onCaughtError && (onCaughtError = options.onCaughtError), void 0 !== options.onRecoverableError && (onRecoverableError = options.onRecoverableError));
		options = createFiberRoot(container, 1, !1, null, null, isStrictMode, identifierPrefix, null, onUncaughtError, onCaughtError, onRecoverableError, defaultOnDefaultTransitionIndicator);
		container[internalContainerInstanceKey] = options.current;
		listenToAllSupportedEvents(container);
		return new ReactDOMRoot(options);
	};
}));
// node_modules/react-dom/client.js
var require_client = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	function checkDCE() {
		if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ === "undefined" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE !== "function") return;
		try {
			__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(checkDCE);
		} catch (err) {
			console.error(err);
		}
	}
	checkDCE();
	module.exports = require_react_dom_client_production();
}));
// node_modules/lucide-react/dist/esm/shared/src/utils.js
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var toKebabCase = (string) => string.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
var toCamelCase = (string) => string.replace(/^([A-Z])|[\s-_]+(\w)/g, (match, p1, p2) => p2 ? p2.toUpperCase() : p1.toLowerCase());
var toPascalCase = (string) => {
	const camelCase = toCamelCase(string);
	return camelCase.charAt(0).toUpperCase() + camelCase.slice(1);
};
var mergeClasses = (...classes) => classes.filter((className, index, array) => {
	return Boolean(className) && className.trim() !== "" && array.indexOf(className) === index;
}).join(" ").trim();
var hasA11yProp = (props) => {
	for (const prop in props) if (prop.startsWith("aria-") || prop === "role" || prop === "title") return true;
};
// node_modules/lucide-react/dist/esm/defaultAttributes.js
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var defaultAttributes = {
	xmlns: "http://www.w3.org/2000/svg",
	width: 24,
	height: 24,
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	strokeWidth: 2,
	strokeLinecap: "round",
	strokeLinejoin: "round"
};
// node_modules/lucide-react/dist/esm/Icon.js
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var import_react$1 = /* @__PURE__ */ __toESM(require_react()), import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var Icon = import_react$1.forwardRef(({ color = "currentColor", size = 24, strokeWidth = 2, absoluteStrokeWidth, className = "", children, iconNode, ...rest }, ref) => import_react$1.createElement("svg", {
	ref,
	...defaultAttributes,
	width: size,
	height: size,
	stroke: color,
	strokeWidth: absoluteStrokeWidth ? Number(strokeWidth) * 24 / Number(size) : strokeWidth,
	className: mergeClasses("lucide", className),
	...!children && !hasA11yProp(rest) && { "aria-hidden": "true" },
	...rest
}, [...iconNode.map(([tag, attrs]) => import_react$1.createElement(tag, attrs)), ...Array.isArray(children) ? children : [children]]));
// node_modules/lucide-react/dist/esm/createLucideIcon.js
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var createLucideIcon = (iconName, iconNode) => {
	const Component = import_react$1.forwardRef(({ className, ...props }, ref) => import_react$1.createElement(Icon, {
		ref,
		iconNode,
		className: mergeClasses(`lucide-${toKebabCase(toPascalCase(iconName))}`, `lucide-${iconName}`, className),
		...props
	}));
	Component.displayName = toPascalCase(iconName);
	return Component;
};
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ArrowLeft = createLucideIcon("arrow-left", [["path", {
	d: "m12 19-7-7 7-7",
	key: "1l729n"
}], ["path", {
	d: "M19 12H5",
	key: "x3x0zl"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Check = createLucideIcon("check", [["path", {
	d: "M20 6 9 17l-5-5",
	key: "1gmf2c"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ChevronLeft = createLucideIcon("chevron-left", [["path", {
	d: "m15 18-6-6 6-6",
	key: "1wnfg3"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var CircleQuestionMark = createLucideIcon("circle-question-mark", [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10",
		key: "1mglay"
	}],
	["path", {
		d: "M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3",
		key: "1u773s"
	}],
	["path", {
		d: "M12 17h.01",
		key: "p32p05"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Crown = createLucideIcon("crown", [["path", {
	d: "M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z",
	key: "1vdc57"
}], ["path", {
	d: "M5 21h14",
	key: "11awu3"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Lightbulb = createLucideIcon("lightbulb", [
	["path", {
		d: "M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5",
		key: "1gvzjb"
	}],
	["path", {
		d: "M9 18h6",
		key: "x1upvd"
	}],
	["path", {
		d: "M10 22h4",
		key: "ceow96"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Lock = createLucideIcon("lock", [["rect", {
	width: "18",
	height: "11",
	x: "3",
	y: "11",
	rx: "2",
	ry: "2",
	key: "1w4ew1"
}], ["path", {
	d: "M7 11V7a5 5 0 0 1 10 0v4",
	key: "fwvmzm"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Music = createLucideIcon("music", [
	["path", {
		d: "M9 18V5l12-2v13",
		key: "1jmyc2"
	}],
	["circle", {
		cx: "6",
		cy: "18",
		r: "3",
		key: "fqmcym"
	}],
	["circle", {
		cx: "18",
		cy: "16",
		r: "3",
		key: "1hluhg"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Play = createLucideIcon("play", [["path", {
	d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
	key: "10ikf1"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var RotateCcw = createLucideIcon("rotate-ccw", [["path", {
	d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",
	key: "1357e3"
}], ["path", {
	d: "M3 3v5h5",
	key: "1xhq8a"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Sparkles = createLucideIcon("sparkles", [
	["path", {
		d: "M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z",
		key: "1s2grr"
	}],
	["path", {
		d: "M20 2v4",
		key: "1rf3ol"
	}],
	["path", {
		d: "M22 4h-4",
		key: "gwowj6"
	}],
	["circle", {
		cx: "4",
		cy: "20",
		r: "2",
		key: "6kqj1y"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Square = createLucideIcon("square", [["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2",
	key: "afitv7"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Star = createLucideIcon("star", [["path", {
	d: "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z",
	key: "r04s7s"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Undo2 = createLucideIcon("undo-2", [["path", {
	d: "M9 14 4 9l5-5",
	key: "102s5s"
}], ["path", {
	d: "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11",
	key: "f3b9sd"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Volume2 = createLucideIcon("volume-2", [
	["path", {
		d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z",
		key: "uqj9uw"
	}],
	["path", {
		d: "M16 9a5 5 0 0 1 0 6",
		key: "1q6k2b"
	}],
	["path", {
		d: "M19.364 18.364a9 9 0 0 0 0-12.728",
		key: "ijwkga"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var VolumeX = createLucideIcon("volume-x", [
	["path", {
		d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z",
		key: "uqj9uw"
	}],
	["line", {
		x1: "22",
		x2: "16",
		y1: "9",
		y2: "15",
		key: "1ewh16"
	}],
	["line", {
		x1: "16",
		x2: "22",
		y1: "9",
		y2: "15",
		key: "5ykzw1"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var X = createLucideIcon("x", [["path", {
	d: "M18 6 6 18",
	key: "1bl5f8"
}], ["path", {
	d: "m6 6 12 12",
	key: "d8bk6v"
}]]);
// src/game/colors.ts
var import_client = require_client();
var FILTER_CYCLE = [
	"red",
	"blue",
	"yellow"
];
function nextFilterColor(color) {
	return FILTER_CYCLE[(FILTER_CYCLE.indexOf(color) + 1) % FILTER_CYCLE.length];
}
function mixBeamColors(colors) {
	let hasR = false;
	let hasB = false;
	let hasY = false;
	for (const c of colors) {
		if (c === "red" || c === "purple" || c === "orange") hasR = true;
		if (c === "blue" || c === "purple" || c === "green") hasB = true;
		if (c === "yellow" || c === "orange" || c === "green") hasY = true;
	}
	const count = (hasR ? 1 : 0) + (hasB ? 1 : 0) + (hasY ? 1 : 0);
	if (count === 0 || count === 3) return "white";
	if (hasR && hasB) return "purple";
	if (hasR && hasY) return "orange";
	if (hasB && hasY) return "green";
	if (hasR) return "red";
	if (hasB) return "blue";
	return "yellow";
}
function getColorRecipeLabel(color) {
	switch (color) {
		case "purple": return "Red + Blue";
		case "orange": return "Red + Yellow";
		case "green": return "Blue + Yellow";
		default: return null;
	}
}
var BEAM_PALETTES = {
	white: {
		name: "Cyan",
		outerGlow: "rgba(0, 150, 255, 0.17)",
		midGlow: "rgba(0, 232, 255, 0.38)",
		arc: "rgba(165, 245, 255, 0.92)",
		arcSub: "rgba(56, 189, 248, 0.74)",
		hex: "#00E5FF",
		brightHex: "#9CF8FF",
		rgb: "0, 232, 255",
		strokeHex: "#7DF6FF"
	},
	red: {
		name: "Red",
		outerGlow: "rgba(255, 36, 72, 0.2)",
		midGlow: "rgba(255, 68, 102, 0.44)",
		arc: "rgba(255, 178, 192, 0.94)",
		arcSub: "rgba(255, 64, 96, 0.78)",
		hex: "#FF3B5C",
		brightHex: "#FFA8B7",
		rgb: "255, 64, 96",
		strokeHex: "#FF7D94"
	},
	blue: {
		name: "Blue",
		outerGlow: "rgba(42, 108, 255, 0.22)",
		midGlow: "rgba(68, 138, 255, 0.46)",
		arc: "rgba(178, 212, 255, 0.94)",
		arcSub: "rgba(72, 142, 255, 0.8)",
		hex: "#3B82FF",
		brightHex: "#A6CBFF",
		rgb: "59, 130, 255",
		strokeHex: "#7BB2FF"
	},
	yellow: {
		name: "Yellow",
		outerGlow: "rgba(255, 196, 0, 0.2)",
		midGlow: "rgba(255, 214, 59, 0.44)",
		arc: "rgba(255, 244, 176, 0.95)",
		arcSub: "rgba(255, 204, 38, 0.78)",
		hex: "#FFD43B",
		brightHex: "#FFF1A6",
		rgb: "255, 212, 59",
		strokeHex: "#FFE27A"
	},
	purple: {
		name: "Purple",
		outerGlow: "rgba(172, 62, 255, 0.22)",
		midGlow: "rgba(196, 98, 255, 0.46)",
		arc: "rgba(232, 194, 255, 0.94)",
		arcSub: "rgba(182, 82, 255, 0.8)",
		hex: "#C05BFF",
		brightHex: "#E6BDFF",
		rgb: "192, 91, 255",
		strokeHex: "#D699FF"
	},
	orange: {
		name: "Orange",
		outerGlow: "rgba(255, 118, 0, 0.22)",
		midGlow: "rgba(255, 148, 36, 0.46)",
		arc: "rgba(255, 222, 168, 0.94)",
		arcSub: "rgba(255, 138, 24, 0.8)",
		hex: "#FF8C1A",
		brightHex: "#FFD399",
		rgb: "255, 140, 26",
		strokeHex: "#FFB466"
	},
	green: {
		name: "Green",
		outerGlow: "rgba(20, 210, 128, 0.2)",
		midGlow: "rgba(46, 232, 138, 0.44)",
		arc: "rgba(182, 255, 216, 0.94)",
		arcSub: "rgba(38, 214, 124, 0.78)",
		hex: "#2EE88A",
		brightHex: "#A8FFD2",
		rgb: "46, 232, 138",
		strokeHex: "#7DF5B8"
	}
};
var PORTAL_PALETTES = {
	A: {
		main: "#A855F7",
		glow: "rgba(168, 85, 247, 0.42)",
		soft: "#E2C2FF"
	},
	B: {
		main: "#14B8A6",
		glow: "rgba(20, 184, 166, 0.42)",
		soft: "#9EF5EB"
	},
	C: {
		main: "#F472B6",
		glow: "rgba(244, 114, 182, 0.42)",
		soft: "#FBCFE8"
	}
};
function getPortalPalette(pairId) {
	return PORTAL_PALETTES[pairId] ?? PORTAL_PALETTES.A;
}
function targetAcceptsColor(requiredColor, beamColor) {
	if (!requiredColor || requiredColor === "white") return true;
	return requiredColor === beamColor;
}
// src/game/types.ts
function cellKey(x, y) {
	return `${x},${y}`;
}
function oppositeOrientation(o) {
	return o === "/" ? "\\" : "/";
}
// src/game/engine.ts
var DIR_DELTA = {
	N: {
		dx: 0,
		dy: -1
	},
	E: {
		dx: 1,
		dy: 0
	},
	S: {
		dx: 0,
		dy: 1
	},
	W: {
		dx: -1,
		dy: 0
	}
};
/** Timing constants expressed in normalized simulation seconds (at 1x speed). */
var SECONDS_PER_CELL = .085;
var ABSORBER_CHARGE_DURATION = .48;
var COMBINER_CHARGE_DURATION = .36;
var PORTAL_WARP_DURATION = .14;
function reflectDir(dir, orientation) {
	if (orientation === "/") switch (dir) {
		case "E": return "N";
		case "N": return "E";
		case "W": return "S";
		case "S": return "W";
	}
	else switch (dir) {
		case "E": return "S";
		case "S": return "E";
		case "W": return "N";
		case "N": return "W";
	}
}
function createInitialMirrors(level) {
	const map = {};
	for (const cell of level.cells) if (cell.kind === "mirror") map[cellKey(cell.x, cell.y)] = cell.initial;
	return map;
}
function createInitialFilters(level) {
	const map = {};
	for (const cell of level.cells) if (cell.kind === "filter") map[cellKey(cell.x, cell.y)] = cell.initialColor;
	return map;
}
function applyToggleKeys(level, toggleKeys) {
	const map = createInitialMirrors(level);
	for (const key of toggleKeys) if (map[key]) map[key] = oppositeOrientation(map[key]);
	return map;
}
/**
* Returns a LevelDef whose cells combine fixed level cells with player-placed tray items.
* Lets simulateLaser / analyzeNearMiss work seamlessly with zero duplicated optics logic.
*/
function buildEffectiveLevel(level, placed) {
	if (!placed || !level.tray || level.tray.length === 0) return level;
	const placedEntries = Object.values(placed);
	if (placedEntries.length === 0) return level;
	const trayMap = /* @__PURE__ */ new Map();
	for (const item of level.tray) trayMap.set(item.id, item);
	const extraCells = [];
	for (const p of placedEntries) {
		const def = trayMap.get(p.itemId);
		if (!def) continue;
		if (def.kind === "mirror") extraCells.push({
			x: p.x,
			y: p.y,
			kind: "mirror",
			initial: def.initial
		});
		else if (def.kind === "filter") extraCells.push({
			x: p.x,
			y: p.y,
			kind: "filter",
			initialColor: def.initialColor
		});
		else if (def.kind === "absorber") extraCells.push({
			x: p.x,
			y: p.y,
			kind: "absorber",
			emitDirs: def.emitDirs,
			requiredHits: def.requiredHits
		});
		else if (def.kind === "combiner") extraCells.push({
			x: p.x,
			y: p.y,
			kind: "combiner",
			emitDirs: def.emitDirs,
			requiredHits: def.requiredHits
		});
		else if (def.kind === "portal") extraCells.push({
			x: p.x,
			y: p.y,
			kind: "portal",
			pairId: def.pairId
		});
	}
	return {
		...level,
		cells: [...level.cells, ...extraCells]
	};
}
function isPlaceableCell(level, placed, x, y) {
	if (x < 0 || x >= level.size || y < 0 || y >= level.size) return false;
	if (placed[cellKey(x, y)]) return false;
	return !level.cells.some((c) => c.x === x && c.y === y);
}
function getUnplacedTrayItems(level, placed) {
	if (!level.tray || level.tray.length === 0) return [];
	const usedIds = new Set(Object.values(placed).map((p) => p.itemId));
	return level.tray.filter((item) => !usedIds.has(item.id));
}
function calculateStars(moves, parMoves) {
	if (moves <= parMoves) return 3;
	if (moves <= parMoves + Math.max(2, Math.ceil(parMoves * .6))) return 2;
	return 1;
}
/**
* Pure, deterministic laser simulation supporting:
* - Primary emitters (optional starting color)
* - Two-sided mirrors ('/' and '\\')
* - Solid obstacles (blocking)
* - Pass-through targets (with optional requiredColor matching)
* - Pass-through color filters (red / blue / yellow)
* - Paired wormhole portals (preserve color & travel direction)
* - Absorbers & Overcharged Absorbers (require 1 or 2+ distinct incoming rays)
* - Color Combiners (mix 2+ incoming beam colors via RYB mixing & re-emit)
*/
function simulateLaser(level, mirrors, filters) {
	const activeFilters = filters ?? createInitialFilters(level);
	const gridMap = /* @__PURE__ */ new Map();
	const portalPairs = /* @__PURE__ */ new Map();
	const totalTargetKeys = [];
	const queue = [];
	for (const cell of level.cells) {
		const k = cellKey(cell.x, cell.y);
		gridMap.set(k, cell);
		if (cell.kind === "target") totalTargetKeys.push(k);
		else if (cell.kind === "emitter") queue.push({
			x: cell.x,
			y: cell.y,
			dir: cell.dir,
			startTime: 0,
			wave: 0,
			sourceKind: "primary",
			color: cell.color ?? "white",
			originKey: k
		});
		else if (cell.kind === "portal") {
			const list = portalPairs.get(cell.pairId) ?? [];
			list.push(cell);
			portalPairs.set(cell.pairId, list);
		}
	}
	const segments = [];
	const events = [];
	const targetHitTimes = {};
	const wrongColorTargetSet = /* @__PURE__ */ new Set();
	const absorberHitTimes = {};
	const absorberFireTimes = {};
	const absorberHitSignatures = /* @__PURE__ */ new Map();
	const absorberHitCounts = {};
	const firedAbsorbers = /* @__PURE__ */ new Set();
	const combinerInputSigs = /* @__PURE__ */ new Map();
	const combinerInputColors = {};
	const combinerOutputColor = {};
	const combinerFireTimes = {};
	const firedCombiners = /* @__PURE__ */ new Set();
	const portalTriggerTimes = {};
	const visitedRays = /* @__PURE__ */ new Set();
	let segCounter = 0;
	while (queue.length > 0 && segments.length < 240) {
		let earliestIdx = 0;
		for (let i = 1; i < queue.length; i++) if (queue[i].startTime < queue[earliestIdx].startTime) earliestIdx = i;
		const ray = queue.splice(earliestIdx, 1)[0];
		if (ray.wave > 20) continue;
		const visitSig = `${ray.x},${ray.y},${ray.dir},${ray.sourceKind},${ray.color}`;
		if (visitedRays.has(visitSig)) continue;
		visitedRays.add(visitSig);
		const { dx, dy } = DIR_DELTA[ray.dir];
		let curX = ray.x;
		let curY = ray.y;
		let segStartX = ray.x;
		let segStartY = ray.y;
		let segStartTime = ray.startTime;
		let curColor = ray.color;
		let steps = 0;
		while (true) {
			const nextX = curX + dx;
			const nextY = curY + dy;
			if (nextX < 0 || nextX >= level.size || nextY < 0 || nextY >= level.size) {
				const endX = curX + dx * .5;
				const endY = curY + dy * .5;
				const dist = steps + .5;
				const endTime = segStartTime + dist * SECONDS_PER_CELL;
				segments.push({
					id: `seg-${segCounter++}`,
					fromX: segStartX,
					fromY: segStartY,
					toX: endX,
					toY: endY,
					dir: ray.dir,
					startTime: segStartTime,
					endTime,
					wave: ray.wave,
					sourceKind: ray.sourceKind,
					color: curColor,
					exitsGrid: true
				});
				break;
			}
			steps += 1;
			curX = nextX;
			curY = nextY;
			const k = cellKey(curX, curY);
			const cell = gridMap.get(k);
			const arrivalTime = segStartTime + steps * SECONDS_PER_CELL;
			if (!cell) continue;
			if (cell.kind === "target") {
				if (targetAcceptsColor(cell.requiredColor, curColor)) {
					if (targetHitTimes[k] === void 0 || arrivalTime < targetHitTimes[k]) targetHitTimes[k] = arrivalTime;
					wrongColorTargetSet.delete(k);
					events.push({
						kind: "target",
						x: curX,
						y: curY,
						time: arrivalTime,
						sourceKind: ray.sourceKind,
						color: curColor
					});
				} else {
					if (targetHitTimes[k] === void 0) wrongColorTargetSet.add(k);
					events.push({
						kind: "target-wrong-color",
						x: curX,
						y: curY,
						time: arrivalTime,
						sourceKind: ray.sourceKind,
						color: curColor
					});
				}
				continue;
			}
			if (cell.kind === "filter") {
				const nextColor = activeFilters[k] ?? cell.initialColor;
				if (nextColor !== curColor) {
					segments.push({
						id: `seg-${segCounter++}`,
						fromX: segStartX,
						fromY: segStartY,
						toX: curX,
						toY: curY,
						dir: ray.dir,
						startTime: segStartTime,
						endTime: arrivalTime,
						wave: ray.wave,
						sourceKind: ray.sourceKind,
						color: curColor,
						exitsGrid: false
					});
					events.push({
						kind: "filter",
						x: curX,
						y: curY,
						time: arrivalTime,
						sourceKind: ray.sourceKind,
						color: nextColor
					});
					segStartX = curX;
					segStartY = curY;
					segStartTime = arrivalTime;
					steps = 0;
					curColor = nextColor;
				}
				continue;
			}
			if (cell.kind === "portal") {
				segments.push({
					id: `seg-${segCounter++}`,
					fromX: segStartX,
					fromY: segStartY,
					toX: curX,
					toY: curY,
					dir: ray.dir,
					startTime: segStartTime,
					endTime: arrivalTime,
					wave: ray.wave,
					sourceKind: ray.sourceKind,
					color: curColor,
					exitsGrid: false
				});
				if (portalTriggerTimes[k] === void 0 || arrivalTime < portalTriggerTimes[k]) portalTriggerTimes[k] = arrivalTime;
				events.push({
					kind: "portal",
					x: curX,
					y: curY,
					time: arrivalTime,
					sourceKind: ray.sourceKind,
					color: curColor
				});
				const exitPortal = (portalPairs.get(cell.pairId) ?? []).find((p) => p.x !== curX || p.y !== curY);
				if (exitPortal) {
					const exitKey = cellKey(exitPortal.x, exitPortal.y);
					const exitTime = arrivalTime + PORTAL_WARP_DURATION;
					if (portalTriggerTimes[exitKey] === void 0 || exitTime < portalTriggerTimes[exitKey]) portalTriggerTimes[exitKey] = exitTime;
					queue.push({
						x: exitPortal.x,
						y: exitPortal.y,
						dir: ray.dir,
						startTime: exitTime,
						wave: ray.wave + 1,
						sourceKind: ray.sourceKind,
						color: curColor,
						originKey: exitKey
					});
				}
				break;
			}
			if (cell.kind === "mirror") {
				segments.push({
					id: `seg-${segCounter++}`,
					fromX: segStartX,
					fromY: segStartY,
					toX: curX,
					toY: curY,
					dir: ray.dir,
					startTime: segStartTime,
					endTime: arrivalTime,
					wave: ray.wave,
					sourceKind: ray.sourceKind,
					color: curColor,
					exitsGrid: false
				});
				events.push({
					kind: "reflect",
					x: curX,
					y: curY,
					time: arrivalTime,
					sourceKind: ray.sourceKind,
					color: curColor
				});
				const orientation = mirrors[k] ?? cell.initial;
				const nextDir = reflectDir(ray.dir, orientation);
				queue.push({
					x: curX,
					y: curY,
					dir: nextDir,
					startTime: arrivalTime,
					wave: ray.wave,
					sourceKind: ray.sourceKind,
					color: curColor,
					originKey: k
				});
				break;
			}
			if (cell.kind === "obstacle" || cell.kind === "emitter") {
				const faceOffset = .34;
				const endX = curX - dx * faceOffset;
				const endY = curY - dy * faceOffset;
				const dist = steps - faceOffset;
				const endTime = segStartTime + dist * SECONDS_PER_CELL;
				segments.push({
					id: `seg-${segCounter++}`,
					fromX: segStartX,
					fromY: segStartY,
					toX: endX,
					toY: endY,
					dir: ray.dir,
					startTime: segStartTime,
					endTime,
					wave: ray.wave,
					sourceKind: ray.sourceKind,
					color: curColor,
					exitsGrid: false
				});
				events.push({
					kind: "block",
					x: endX,
					y: endY,
					time: endTime,
					sourceKind: ray.sourceKind,
					color: curColor
				});
				break;
			}
			if (cell.kind === "absorber") {
				const faceOffset = .36;
				const endX = curX - dx * faceOffset;
				const endY = curY - dy * faceOffset;
				const dist = steps - faceOffset;
				const endTime = segStartTime + dist * SECONDS_PER_CELL;
				segments.push({
					id: `seg-${segCounter++}`,
					fromX: segStartX,
					fromY: segStartY,
					toX: endX,
					toY: endY,
					dir: ray.dir,
					startTime: segStartTime,
					endTime,
					wave: ray.wave,
					sourceKind: ray.sourceKind,
					color: curColor,
					exitsGrid: false
				});
				events.push({
					kind: "absorber-hit",
					x: curX,
					y: curY,
					time: endTime,
					sourceKind: ray.sourceKind,
					color: curColor
				});
				const required = cell.requiredHits ?? 1;
				const sigs = absorberHitSignatures.get(k) ?? /* @__PURE__ */ new Set();
				sigs.add(`${ray.originKey}:${ray.dir}`);
				absorberHitSignatures.set(k, sigs);
				absorberHitCounts[k] = sigs.size;
				if (absorberHitTimes[k] === void 0 || endTime < absorberHitTimes[k]) absorberHitTimes[k] = endTime;
				if (!firedAbsorbers.has(k) && sigs.size >= required) {
					firedAbsorbers.add(k);
					const fireTime = endTime + ABSORBER_CHARGE_DURATION;
					absorberFireTimes[k] = fireTime;
					events.push({
						kind: "absorber-fire",
						x: curX,
						y: curY,
						time: fireTime,
						sourceKind: "absorber",
						color: curColor
					});
					for (const emitDir of cell.emitDirs) queue.push({
						x: curX,
						y: curY,
						dir: emitDir,
						startTime: fireTime,
						wave: ray.wave + 1,
						sourceKind: "absorber",
						color: curColor === "white" ? "white" : curColor,
						originKey: k
					});
				}
				break;
			}
			if (cell.kind === "combiner") {
				const faceOffset = .34;
				const endX = curX - dx * faceOffset;
				const endY = curY - dy * faceOffset;
				const dist = steps - faceOffset;
				const endTime = segStartTime + dist * SECONDS_PER_CELL;
				segments.push({
					id: `seg-${segCounter++}`,
					fromX: segStartX,
					fromY: segStartY,
					toX: endX,
					toY: endY,
					dir: ray.dir,
					startTime: segStartTime,
					endTime,
					wave: ray.wave,
					sourceKind: ray.sourceKind,
					color: curColor,
					exitsGrid: false
				});
				events.push({
					kind: "combiner-hit",
					x: curX,
					y: curY,
					time: endTime,
					sourceKind: ray.sourceKind,
					color: curColor
				});
				const required = cell.requiredHits ?? 2;
				const map = combinerInputSigs.get(k) ?? /* @__PURE__ */ new Map();
				map.set(`${ray.originKey}:${ray.dir}`, curColor);
				combinerInputSigs.set(k, map);
				const colors = Array.from(map.values());
				combinerInputColors[k] = colors;
				if (!firedCombiners.has(k) && colors.length >= required) {
					firedCombiners.add(k);
					const mixed = mixBeamColors(colors);
					combinerOutputColor[k] = mixed;
					const fireTime = endTime + COMBINER_CHARGE_DURATION;
					combinerFireTimes[k] = fireTime;
					events.push({
						kind: "combiner-fire",
						x: curX,
						y: curY,
						time: fireTime,
						sourceKind: "combiner",
						color: mixed
					});
					for (const emitDir of cell.emitDirs) queue.push({
						x: curX,
						y: curY,
						dir: emitDir,
						startTime: fireTime,
						wave: ray.wave + 1,
						sourceKind: "combiner",
						color: mixed,
						originKey: k
					});
				}
				break;
			}
		}
	}
	let totalDuration = 0;
	for (const seg of segments) if (seg.endTime > totalDuration) totalDuration = seg.endTime;
	for (const t of Object.values(absorberFireTimes)) if (t > totalDuration) totalDuration = t;
	for (const t of Object.values(combinerFireTimes)) if (t > totalDuration) totalDuration = t;
	const activatedTargets = totalTargetKeys.filter((k) => targetHitTimes[k] !== void 0);
	const wrongColorTargets = Array.from(wrongColorTargetSet);
	const chargedAbsorbers = Array.from(firedAbsorbers);
	events.sort((a, b) => a.time - b.time);
	return {
		segments,
		events,
		activatedTargets,
		totalTargets: totalTargetKeys.length,
		wrongColorTargets,
		chargedAbsorbers,
		absorberHitCounts,
		absorberHitTimes,
		absorberFireTimes,
		combinerInputColors,
		combinerOutputColor,
		combinerFireTimes,
		targetHitTimes,
		portalTriggerTimes,
		totalDuration,
		solved: totalTargetKeys.length > 0 && activatedTargets.length === totalTargetKeys.length
	};
}
/**
* Pure diagnostic helper explaining why a laser run missed.
*/
function analyzeNearMiss(level, simulation, unplacedCount = 0) {
	if (simulation.solved) return null;
	if (simulation.wrongColorTargets.length > 0) {
		const [wx, wy] = simulation.wrongColorTargets[0].split(",").map(Number);
		const cell = level.cells.find((c) => c.x === wx && c.y === wy);
		if (cell && cell.kind === "target" && cell.requiredColor) {
			const palette = BEAM_PALETTES[cell.requiredColor];
			const recipe = getColorRecipeLabel(cell.requiredColor);
			return {
				kind: "wrong-color",
				message: recipe ? `Needs ${palette.name} (${recipe})` : `Needs ${palette.name} beam`,
				focusPoint: {
					x: wx,
					y: wy
				}
			};
		}
	}
	for (const cell of level.cells) {
		if (cell.kind !== "absorber") continue;
		const req = cell.requiredHits ?? 1;
		const k = cellKey(cell.x, cell.y);
		const hits = simulation.absorberHitCounts[k] ?? 0;
		if (req > 1 && hits > 0 && hits < req) {
			const need = req - hits;
			return {
				kind: "overcharge-partial",
				message: `Absorber needs ${need} more ${need === 1 ? "beam" : "beams"}`,
				focusPoint: {
					x: cell.x,
					y: cell.y
				}
			};
		}
	}
	for (const cell of level.cells) {
		if (cell.kind !== "combiner") continue;
		const req = cell.requiredHits ?? 2;
		const k = cellKey(cell.x, cell.y);
		const hits = simulation.combinerInputColors[k]?.length ?? 0;
		if (hits > 0 && hits < req) {
			const need = req - hits;
			return {
				kind: "combiner-partial",
				message: `Combiner needs ${need} more ${need === 1 ? "color" : "colors"}`,
				focusPoint: {
					x: cell.x,
					y: cell.y
				}
			};
		}
	}
	const unlitTargets = level.cells.filter((c) => c.kind === "target" && !simulation.activatedTargets.includes(cellKey(c.x, c.y)));
	if (unlitTargets.length === 0) return null;
	let bestBlocked = null;
	for (const ev of simulation.events) {
		if (ev.kind !== "block") continue;
		for (const t of unlitTargets) if (Math.abs(ev.y - t.y) < .45 || Math.abs(ev.x - t.x) < .45) {
			const dist = Math.hypot(ev.x - t.x, ev.y - t.y);
			if (!bestBlocked || dist < bestBlocked.dist) bestBlocked = {
				dist,
				focus: {
					x: ev.x,
					y: ev.y
				},
				target: {
					x: t.x,
					y: t.y
				}
			};
		}
	}
	if (bestBlocked) return {
		kind: "blocked-align",
		message: bestBlocked.dist <= 2.5 ? "Blocked right before target" : "Path blocked along target line",
		focusPoint: bestBlocked.focus,
		targetPoint: bestBlocked.target
	};
	let bestClose = null;
	for (const seg of simulation.segments) for (const t of unlitTargets) {
		const dx = seg.toX - seg.fromX;
		const dy = seg.toY - seg.fromY;
		const lenSq = dx * dx + dy * dy;
		if (lenSq < .001) continue;
		const proj = Math.max(0, Math.min(1, ((t.x - seg.fromX) * dx + (t.y - seg.fromY) * dy) / lenSq));
		const px = seg.fromX + dx * proj;
		const py = seg.fromY + dy * proj;
		const dist = Math.hypot(t.x - px, t.y - py);
		if (dist > .2 && dist <= 1.65) {
			if (!bestClose || dist < bestClose.dist) bestClose = {
				dist,
				focus: {
					x: px,
					y: py
				},
				target: {
					x: t.x,
					y: t.y
				}
			};
		}
	}
	if (bestClose) return {
		kind: "row-col-miss",
		message: "So close — adjust a mirror angle",
		focusPoint: bestClose.focus,
		targetPoint: bestClose.target
	};
	const unchargedAbsorber = level.cells.find((c) => c.kind === "absorber" && !simulation.chargedAbsorbers.includes(cellKey(c.x, c.y)));
	if (unchargedAbsorber) {
		const req = unchargedAbsorber.kind === "absorber" ? unchargedAbsorber.requiredHits ?? 1 : 1;
		return {
			kind: "uncharged-absorber",
			message: req > 1 ? `Overcharge absorber needs ${req} beams` : "Charge the absorber to unlock the path",
			focusPoint: {
				x: unchargedAbsorber.x,
				y: unchargedAbsorber.y
			}
		};
	}
	const unchargedCombiner = level.cells.find((c) => c.kind === "combiner" && simulation.combinerFireTimes[cellKey(c.x, c.y)] === void 0);
	if (unchargedCombiner) return {
		kind: "combiner-partial",
		message: "Send two colors into the combiner",
		focusPoint: {
			x: unchargedCombiner.x,
			y: unchargedCombiner.y
		}
	};
	if (unplacedCount > 0) return {
		kind: "unplaced-items",
		message: `${unplacedCount} ${unplacedCount === 1 ? "item" : "items"} left in tray to place`
	};
	const remaining = unlitTargets.length;
	return {
		kind: "generic",
		message: `${remaining} ${remaining === 1 ? "target" : "targets"} remaining`
	};
}
/**
* Returns a single gentle hint step (place a tray item, cycle a filter,
* or flip a mirror) that differs from the verified solution.
*/
function findOneHintTarget(level, mirrors, filters, placed) {
	if (level.tray && level.solutionPlacements && placed) {
		const byItemId = /* @__PURE__ */ new Map();
		for (const [k, p] of Object.entries(placed)) byItemId.set(p.itemId, {
			x: p.x,
			y: p.y,
			key: k
		});
		const trayMap = new Map(level.tray.map((t) => [t.id, t]));
		for (const sp of level.solutionPlacements) {
			const targetKey = cellKey(sp.x, sp.y);
			const cur = byItemId.get(sp.itemId);
			const def = trayMap.get(sp.itemId);
			if (!cur || cur.x !== sp.x || cur.y !== sp.y) return {
				kind: "place",
				key: targetKey,
				itemId: sp.itemId,
				orientation: sp.orientation ?? (def?.kind === "mirror" ? def.initial : void 0),
				filterColor: sp.filterColor ?? (def?.kind === "filter" ? def.initialColor : void 0)
			};
			if (def?.kind === "mirror") {
				const want = sp.orientation ?? def.initial;
				if (mirrors[targetKey] && mirrors[targetKey] !== want) return {
					kind: "mirror",
					key: targetKey
				};
			} else if (def?.kind === "filter" && filters) {
				const want = sp.filterColor ?? def.initialColor;
				if (filters[targetKey] && filters[targetKey] !== want) return {
					kind: "filter",
					key: targetKey
				};
			}
		}
	}
	if (level.solutionFilters && filters) {
		for (const [k, targetColor] of Object.entries(level.solutionFilters)) if (filters[k] && filters[k] !== targetColor) return {
			kind: "filter",
			key: k
		};
	}
	if (level.solution && level.solution.length > 0) {
		const solvedMap = applyToggleKeys(level, level.solution);
		const rotatable = level.cells.filter((c) => c.kind === "mirror" && !c.fixed);
		for (const m of rotatable) {
			const k = cellKey(m.x, m.y);
			if (mirrors[k] && solvedMap[k] && mirrors[k] !== solvedMap[k]) return {
				kind: "mirror",
				key: k
			};
		}
	}
	return null;
}
// node_modules/react/cjs/react-jsx-runtime.production.js
/**
* @license React
* react-jsx-runtime.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_jsx_runtime_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element");
	function jsxProd(type, config, maybeKey) {
		var key = null;
		void 0 !== maybeKey && (key = "" + maybeKey);
		void 0 !== config.key && (key = "" + config.key);
		if ("key" in config) {
			maybeKey = {};
			for (var propName in config) "key" !== propName && (maybeKey[propName] = config[propName]);
		} else maybeKey = config;
		config = maybeKey.ref;
		return {
			$$typeof: REACT_ELEMENT_TYPE,
			type,
			key,
			ref: void 0 !== config ? config : null,
			props: maybeKey
		};
	}
	exports.Fragment = Symbol.for("react.fragment");
	exports.jsx = jsxProd;
	exports.jsxs = jsxProd;
}));
// src/components/LaserCanvas.tsx
var import_jsx_runtime = (/* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = require_react_jsx_runtime_production();
})))();
var DIR_ANGLE = {
	E: 0,
	S: Math.PI / 2,
	W: Math.PI,
	N: -Math.PI / 2
};
function clamp01$1(v) {
	return v < 0 ? 0 : v > 1 ? 1 : v;
}
function hash1(n) {
	const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
	return s - Math.floor(s);
}
/** Crackling organic sci-fi electric arc path between two points. */
function traceElectricPath(ctx, x1, y1, x2, y2, cellPx, timeNow, seed, ampScale, waveFreq, phaseSpeed) {
	const dx = x2 - x1;
	const dy = y2 - y1;
	const len = Math.hypot(dx, dy);
	if (len < 1) return;
	const nx = -dy / len;
	const ny = dx / len;
	const steps = Math.max(8, Math.min(54, Math.round(len / (cellPx * .11))));
	const snapFrame = Math.floor(timeNow * 22);
	ctx.beginPath();
	ctx.moveTo(x1, y1);
	for (let i = 1; i < steps; i++) {
		const t = i / steps;
		const envelope = Math.sin(Math.PI * t);
		const wave = Math.sin(t * len * waveFreq - timeNow * phaseSpeed + seed * 3.1) * .55 + Math.sin(t * len * waveFreq * 1.9 - timeNow * (phaseSpeed * 1.45) - seed * 1.7) * .35;
		const jitter = (hash1(i * 17.3 + seed * 41.7 + snapFrame * 13.1) - .5) * 1.7;
		const offset = (wave * .5 + jitter) * cellPx * ampScale * envelope;
		ctx.lineTo(x1 + dx * t + nx * offset, y1 + dy * t + ny * offset);
	}
	ctx.lineTo(x2, y2);
}
/**
* High-DPI additive Canvas engine for multi-color sci-fi electric plasma beams,
* realistic mirror specular surface reflections, directional bounce sheen cones,
* absorber/combiner charge spirals, portal warp flashes, and reactive sparks.
*/
function LaserCanvas({ gridSize, simulation, simTime, mirrors, nearMiss = null, victoryBurst = false, liveEditTick = 0 }) {
	const canvasRef = import_react.useRef(null);
	const sparksRef = import_react.useRef([]);
	const lastFrameRef = import_react.useRef(0);
	const lastSpawnSimRef = import_react.useRef(-1);
	const victoryFiredRef = import_react.useRef(false);
	const simulationRef = import_react.useRef(simulation);
	const simTimeRef = import_react.useRef(simTime);
	const gridSizeRef = import_react.useRef(gridSize);
	const mirrorsRef = import_react.useRef(mirrors);
	const nearMissRef = import_react.useRef(nearMiss);
	const victoryBurstRef = import_react.useRef(victoryBurst);
	simulationRef.current = simulation;
	simTimeRef.current = simTime;
	gridSizeRef.current = gridSize;
	mirrorsRef.current = mirrors;
	nearMissRef.current = nearMiss;
	victoryBurstRef.current = victoryBurst;
	import_react.useEffect(() => {
		if (!simulation) {
			sparksRef.current = [];
			lastSpawnSimRef.current = -1;
			victoryFiredRef.current = false;
		}
	}, [simulation]);
	import_react.useEffect(() => {
		if (liveEditTick > 0) victoryFiredRef.current = false;
	}, [liveEditTick]);
	import_react.useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		const prefersReduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
		let rafId = 0;
		lastFrameRef.current = performance.now();
		const resize = () => {
			const parent = canvas.parentElement;
			if (!parent) return;
			const rect = parent.getBoundingClientRect();
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			const w = Math.max(1, Math.round(rect.width * dpr));
			const h = Math.max(1, Math.round(rect.height * dpr));
			if (canvas.width !== w || canvas.height !== h) {
				canvas.width = w;
				canvas.height = h;
			}
		};
		const observer = new ResizeObserver(resize);
		if (canvas.parentElement) observer.observe(canvas.parentElement);
		resize();
		const render = (nowMs) => {
			const dt = Math.min((nowMs - lastFrameRef.current) / 1e3, .05);
			lastFrameRef.current = nowMs;
			const clock = nowMs / 1e3;
			const w = canvas.width;
			const h = canvas.height;
			ctx.clearRect(0, 0, w, h);
			const sim = simulationRef.current;
			const tSim = simTimeRef.current;
			const cellPx = w / gridSizeRef.current;
			const currentMirrors = mirrorsRef.current;
			if (sim && tSim > 0) {
				ctx.save();
				ctx.globalCompositeOperation = "lighter";
				ctx.lineCap = "round";
				ctx.lineJoin = "round";
				const resolveSegPalette = (color, sourceKind) => {
					if (sourceKind === "absorber" && color === "white") return {
						outerGlow: "rgba(255, 118, 0, 0.18)",
						midGlow: "rgba(255, 184, 52, 0.4)",
						arc: "rgba(255, 224, 128, 0.94)",
						arcSub: "rgba(255, 145, 20, 0.76)",
						brightHex: "#FFE49E",
						rgb: "255, 196, 65",
						sparkHex: "#FFD166"
					};
					const pal = BEAM_PALETTES[color];
					return {
						outerGlow: pal.outerGlow,
						midGlow: pal.midGlow,
						arc: pal.arc,
						arcSub: pal.arcSub,
						brightHex: pal.brightHex,
						rgb: pal.rgb,
						sparkHex: pal.brightHex
					};
				};
				const mirrorIncoming = /* @__PURE__ */ new Map();
				for (const seg of sim.segments) {
					if (seg.exitsGrid || tSim < seg.endTime) continue;
					const k = cellKey(Math.round(seg.toX), Math.round(seg.toY));
					if (!currentMirrors[k]) continue;
					const list = mirrorIncoming.get(k) ?? [];
					list.push({
						dir: seg.dir,
						color: seg.color,
						sourceKind: seg.sourceKind,
						time: seg.endTime
					});
					mirrorIncoming.set(k, list);
				}
				if (!prefersReduced && tSim !== lastSpawnSimRef.current) {
					const sparks = sparksRef.current;
					if (sparks.length < 160) {
						for (const ev of sim.events) if (tSim >= ev.time && tSim - ev.time < .045) {
							const pal = resolveSegPalette(ev.color, ev.sourceKind);
							const burstCount = ev.kind === "absorber-fire" || ev.kind === "combiner-fire" ? 14 : ev.kind === "target" || ev.kind === "portal" ? 10 : ev.kind === "filter" ? 8 : 5;
							for (let b = 0; b < burstCount; b++) {
								const angle = Math.random() * Math.PI * 2;
								const speed = (.65 + Math.random() * 2.1) * cellPx;
								sparks.push({
									x: (ev.x + .5) * cellPx,
									y: (ev.y + .5) * cellPx,
									vx: Math.cos(angle) * speed,
									vy: Math.sin(angle) * speed,
									life: 0,
									maxLife: .24 + Math.random() * .28,
									color: ev.kind === "target-wrong-color" ? "#FF758F" : pal.sparkHex,
									size: (.018 + Math.random() * .025) * cellPx
								});
							}
						}
					}
					lastSpawnSimRef.current = tSim;
				}
				for (let idx = 0; idx < sim.segments.length; idx++) {
					const seg = sim.segments[idx];
					if (tSim < seg.startTime) continue;
					const segDur = Math.max(1e-4, seg.endTime - seg.startTime);
					const progress = clamp01$1((tSim - seg.startTime) / segDur);
					const x1 = (seg.fromX + .5) * cellPx;
					const y1 = (seg.fromY + .5) * cellPx;
					const fullX2 = (seg.toX + .5) * cellPx;
					const fullY2 = (seg.toY + .5) * cellPx;
					const x2 = x1 + (fullX2 - x1) * progress;
					const y2 = y1 + (fullY2 - y1) * progress;
					const dx = x2 - x1;
					const dy = y2 - y1;
					const len = Math.hypot(dx, dy);
					if (len < 1) continue;
					const pal = resolveSegPalette(seg.color, seg.sourceKind);
					const breath = prefersReduced ? 1 : .92 + Math.sin(clock * 14 + idx) * .08;
					ctx.strokeStyle = pal.outerGlow;
					ctx.lineWidth = cellPx * .36 * breath;
					ctx.beginPath();
					ctx.moveTo(x1, y1);
					ctx.lineTo(x2, y2);
					ctx.stroke();
					ctx.strokeStyle = pal.midGlow;
					ctx.lineWidth = cellPx * .135 * breath;
					ctx.beginPath();
					ctx.moveTo(x1, y1);
					ctx.lineTo(x2, y2);
					ctx.stroke();
					if (!prefersReduced) {
						traceElectricPath(ctx, x1, y1, x2, y2, cellPx, clock, idx + 1.4, .032, .085, 19);
						ctx.strokeStyle = pal.arcSub;
						ctx.lineWidth = cellPx * .04;
						ctx.stroke();
						traceElectricPath(ctx, x1, y1, x2, y2, cellPx, clock * 1.15, idx + 7.9, .068, .11, 28);
						ctx.strokeStyle = pal.arc;
						ctx.lineWidth = cellPx * .027;
						ctx.stroke();
						traceElectricPath(ctx, x1, y1, x2, y2, cellPx, clock * .85, idx + 19.3, .088, .06, -16);
						ctx.strokeStyle = `rgba(${pal.rgb}, 0.52)`;
						ctx.lineWidth = cellPx * .015;
						ctx.stroke();
					}
					ctx.strokeStyle = "rgba(255, 255, 255, 0.96)";
					ctx.lineWidth = cellPx * .024;
					ctx.beginPath();
					ctx.moveTo(x1, y1);
					ctx.lineTo(x2, y2);
					ctx.stroke();
					if (!prefersReduced) {
						const boltSpacing = cellPx * 1.4;
						const offset = (clock * (cellPx * 4.2) + idx * 31) % boltSpacing;
						for (let d = offset; d < len; d += boltSpacing) {
							const t = d / len;
							const bx = x1 + dx * t;
							const by = y1 + dy * t;
							const r = cellPx * .12;
							const grad = ctx.createRadialGradient(bx, by, 0, bx, by, r);
							grad.addColorStop(0, "rgba(255,255,255,0.95)");
							grad.addColorStop(.35, `rgba(${pal.rgb}, 0.62)`);
							grad.addColorStop(1, "rgba(0,0,0,0)");
							ctx.fillStyle = grad;
							ctx.beginPath();
							ctx.arc(bx, by, r, 0, Math.PI * 2);
							ctx.fill();
						}
					}
					if (progress < 1) {
						const headR = cellPx * .27;
						const grad = ctx.createRadialGradient(x2, y2, 0, x2, y2, headR);
						grad.addColorStop(0, "rgba(255,255,255,1)");
						grad.addColorStop(.28, `rgba(${pal.rgb}, 0.92)`);
						grad.addColorStop(1, "rgba(0,0,0,0)");
						ctx.fillStyle = grad;
						ctx.beginPath();
						ctx.arc(x2, y2, headR, 0, Math.PI * 2);
						ctx.fill();
					}
				}
				for (const [k, hits] of mirrorIncoming.entries()) {
					const [mx, my] = k.split(",").map(Number);
					const orient = currentMirrors[k];
					if (!orient) continue;
					const cx = (mx + .5) * cellPx;
					const cy = (my + .5) * cellPx;
					const bladeAngle = orient === "/" ? -Math.PI / 4 : Math.PI / 4;
					const bx = Math.cos(bladeAngle);
					const by = Math.sin(bladeAngle);
					for (const hit of hits) {
						const age = tSim - hit.time;
						const flashBoost = age < .28 ? 1 + (1 - age / .28) * .8 : 1;
						const pal = resolveSegPalette(hit.color, hit.sourceKind);
						const inAngle = DIR_ANGLE[hit.dir];
						const incDx = -Math.cos(inAngle);
						const incDy = -Math.sin(inAngle);
						let nx = -by;
						let ny = bx;
						if (nx * incDx + ny * incDy < 0) {
							nx = -nx;
							ny = -ny;
						}
						const normalAngle = Math.atan2(ny, nx);
						ctx.save();
						ctx.translate(cx, cy);
						const fanR = cellPx * .52 * (prefersReduced ? 1 : .96 + Math.sin(clock * 12) * .04);
						const fanGrad = ctx.createRadialGradient(0, 0, cellPx * .03, 0, 0, fanR);
						fanGrad.addColorStop(0, `rgba(255, 255, 255, ${.55 * Math.min(1, flashBoost * .85)})`);
						fanGrad.addColorStop(.28, `rgba(${pal.rgb}, ${.34 * Math.min(1, flashBoost * .85)})`);
						fanGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
						ctx.fillStyle = fanGrad;
						ctx.beginPath();
						ctx.moveTo(0, 0);
						ctx.arc(0, 0, fanR, normalAngle - Math.PI * .44, normalAngle + Math.PI * .44);
						ctx.closePath();
						ctx.fill();
						const halfLen = cellPx * .34;
						const faceOff = cellPx * .035;
						const sx1 = -bx * halfLen + nx * faceOff;
						const sy1 = -by * halfLen + ny * faceOff;
						const sx2 = bx * halfLen + nx * faceOff;
						const sy2 = by * halfLen + ny * faceOff;
						ctx.strokeStyle = `rgba(${pal.rgb}, 0.88)`;
						ctx.lineWidth = cellPx * .068 * Math.min(1.4, flashBoost);
						ctx.beginPath();
						ctx.moveTo(sx1, sy1);
						ctx.lineTo(sx2, sy2);
						ctx.stroke();
						ctx.strokeStyle = "rgba(255, 255, 255, 0.98)";
						ctx.lineWidth = cellPx * .025;
						ctx.beginPath();
						ctx.moveTo(sx1 * .72 + nx * faceOff * .4, sy1 * .72 + ny * faceOff * .4);
						ctx.lineTo(sx2 * .72 + nx * faceOff * .4, sy2 * .72 + ny * faceOff * .4);
						ctx.stroke();
						ctx.restore();
					}
				}
				for (const [k, hitTime] of Object.entries(sim.absorberHitTimes)) {
					if (tSim < hitTime) continue;
					const [ax, ay] = k.split(",").map(Number);
					const cx = (ax + .5) * cellPx;
					const cy = (ay + .5) * cellPx;
					const charge = clamp01$1((tSim - hitTime) / ABSORBER_CHARGE_DURATION);
					const fireTime = sim.absorberFireTimes[k];
					const isCharged = fireTime !== void 0 && tSim >= fireTime;
					const haloR = cellPx * (.42 + charge * .32 + (isCharged ? .14 : 0));
					const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, haloR);
					grad.addColorStop(0, isCharged ? "rgba(255, 224, 130, 0.75)" : "rgba(255, 165, 45, 0.42)");
					grad.addColorStop(.5, isCharged ? "rgba(255, 130, 0, 0.22)" : "rgba(0, 210, 255, 0.12)");
					grad.addColorStop(1, "rgba(0, 0, 0, 0)");
					ctx.fillStyle = grad;
					ctx.beginPath();
					ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
					ctx.fill();
					if (!prefersReduced && charge > 0 && charge < 1) for (let a = 0; a < 3; a++) {
						const baseAngle = clock * 7.5 + a * Math.PI * 2 / 3;
						const rx = cx + Math.cos(baseAngle) * cellPx * (.34 - charge * .13);
						const ry = cy + Math.sin(baseAngle) * cellPx * (.34 - charge * .13);
						traceElectricPath(ctx, rx, ry, cx, cy, cellPx, clock, a + 3, .055, .1, 20);
						ctx.strokeStyle = "rgba(255, 220, 120, 0.85)";
						ctx.lineWidth = cellPx * .018;
						ctx.stroke();
					}
				}
				for (const [k, outColor] of Object.entries(sim.combinerOutputColor)) {
					const fireTime = sim.combinerFireTimes[k];
					if (fireTime === void 0 || tSim < fireTime - .36) continue;
					const [bx, by] = k.split(",").map(Number);
					const cx = (bx + .5) * cellPx;
					const cy = (by + .5) * cellPx;
					const pal = BEAM_PALETTES[outColor];
					const isCharged = tSim >= fireTime;
					const haloR = cellPx * (isCharged ? .62 : .44);
					const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, haloR);
					grad.addColorStop(0, `rgba(255, 255, 255, ${isCharged ? .62 : .35})`);
					grad.addColorStop(.35, `rgba(${pal.rgb}, ${isCharged ? .46 : .25})`);
					grad.addColorStop(1, "rgba(0, 0, 0, 0)");
					ctx.fillStyle = grad;
					ctx.beginPath();
					ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
					ctx.fill();
				}
				for (const [k, hitTime] of Object.entries(sim.targetHitTimes)) {
					if (tSim < hitTime) continue;
					const [tx, ty] = k.split(",").map(Number);
					const pal = BEAM_PALETTES[sim.events.find((e) => e.kind === "target" && e.x === tx && e.y === ty)?.color ?? "white"];
					const cx = (tx + .5) * cellPx;
					const cy = (ty + .5) * cellPx;
					const pulse = prefersReduced ? 1 : .92 + Math.sin(clock * 8 + tx + ty) * .08;
					const r = cellPx * .58 * pulse;
					const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
					grad.addColorStop(0, "rgba(255, 255, 255, 0.72)");
					grad.addColorStop(.28, `rgba(${pal.rgb}, 0.46)`);
					grad.addColorStop(.62, `rgba(${pal.rgb}, 0.14)`);
					grad.addColorStop(1, "rgba(0, 0, 0, 0)");
					ctx.fillStyle = grad;
					ctx.beginPath();
					ctx.arc(cx, cy, r, 0, Math.PI * 2);
					ctx.fill();
				}
				for (const ev of sim.events) {
					if (tSim < ev.time) continue;
					if (ev.kind === "block") {
						const pal = resolveSegPalette(ev.color, ev.sourceKind);
						const cx = (ev.x + .5) * cellPx;
						const cy = (ev.y + .5) * cellPx;
						const r = cellPx * .2;
						const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
						grad.addColorStop(0, "rgba(255,255,255,0.92)");
						grad.addColorStop(.4, `rgba(${pal.rgb}, 0.65)`);
						grad.addColorStop(1, "rgba(0,0,0,0)");
						ctx.fillStyle = grad;
						ctx.beginPath();
						ctx.arc(cx, cy, r, 0, Math.PI * 2);
						ctx.fill();
					} else if (ev.kind === "target-wrong-color") {
						const cx = (ev.x + .5) * cellPx;
						const cy = (ev.y + .5) * cellPx;
						const rr = cellPx * (.28 + (prefersReduced ? .08 : clock * .45 % .22));
						ctx.save();
						ctx.globalCompositeOperation = "source-over";
						ctx.strokeStyle = "rgba(255, 110, 138, 0.72)";
						ctx.lineWidth = Math.max(1.5, cellPx * .024);
						ctx.beginPath();
						ctx.arc(cx, cy, rr, 0, Math.PI * 2);
						ctx.stroke();
						ctx.restore();
					}
				}
				if (!prefersReduced && victoryBurstRef.current && !victoryFiredRef.current) {
					victoryFiredRef.current = true;
					const sparks = sparksRef.current;
					for (const k of sim.activatedTargets) {
						const [tx, ty] = k.split(",").map(Number);
						const targetHex = BEAM_PALETTES[sim.events.find((e) => e.kind === "target" && e.x === tx && e.y === ty)?.color ?? "white"].brightHex;
						for (let b = 0; b < 22; b++) {
							const angle = b / 22 * Math.PI * 2 + (Math.random() - .5) * .25;
							const speed = (1.1 + Math.random() * 2.8) * cellPx;
							sparks.push({
								x: (tx + .5) * cellPx,
								y: (ty + .5) * cellPx,
								vx: Math.cos(angle) * speed,
								vy: Math.sin(angle) * speed,
								life: 0,
								maxLife: .55 + Math.random() * .38,
								color: b % 3 === 0 ? "#FFFFFF" : b % 2 === 0 ? targetHex : "#FFD166",
								size: (.022 + Math.random() * .032) * cellPx
							});
						}
					}
				}
				const miss = nearMissRef.current;
				if (miss && (miss.kind === "blocked-align" || miss.kind === "row-col-miss") && miss.focusPoint && miss.targetPoint) {
					const fx = (miss.focusPoint.x + .5) * cellPx;
					const fy = (miss.focusPoint.y + .5) * cellPx;
					const tx = (miss.targetPoint.x + .5) * cellPx;
					const ty = (miss.targetPoint.y + .5) * cellPx;
					const pulse = prefersReduced ? .75 : .48 + .34 * Math.sin(clock * 5.2);
					ctx.save();
					ctx.globalCompositeOperation = "source-over";
					ctx.setLineDash([cellPx * .09, cellPx * .09]);
					ctx.lineDashOffset = prefersReduced ? 0 : -clock * cellPx * .45;
					ctx.strokeStyle = `rgba(255, 130, 148, ${.65 * pulse})`;
					ctx.lineWidth = Math.max(1.5, cellPx * .02);
					ctx.beginPath();
					ctx.moveTo(fx, fy);
					ctx.lineTo(tx, ty);
					ctx.stroke();
					ctx.setLineDash([]);
					const rippleR = cellPx * (.14 + (prefersReduced ? .08 : clock * .35 % .24));
					const rippleAlpha = prefersReduced ? .45 : (1 - clock * .35 % .24 / .24) * .75;
					ctx.strokeStyle = `rgba(255, 128, 146, ${rippleAlpha})`;
					ctx.lineWidth = Math.max(1.5, cellPx * .022);
					ctx.beginPath();
					ctx.arc(fx, fy, rippleR, 0, Math.PI * 2);
					ctx.stroke();
					ctx.restore();
				}
				const sparks = sparksRef.current;
				for (let i = sparks.length - 1; i >= 0; i--) {
					const sp = sparks[i];
					sp.life += dt;
					if (sp.life >= sp.maxLife) {
						sparks.splice(i, 1);
						continue;
					}
					sp.x += sp.vx * dt;
					sp.y += sp.vy * dt;
					sp.vx *= .92;
					sp.vy *= .92;
					const alpha = 1 - sp.life / sp.maxLife;
					ctx.globalAlpha = alpha;
					ctx.fillStyle = sp.color;
					ctx.beginPath();
					ctx.arc(sp.x, sp.y, sp.size * (.4 + alpha * .8), 0, Math.PI * 2);
					ctx.fill();
				}
				ctx.globalAlpha = 1;
				ctx.restore();
			}
			rafId = requestAnimationFrame(render);
		};
		rafId = requestAnimationFrame(render);
		return () => {
			cancelAnimationFrame(rafId);
			observer.disconnect();
		};
	}, []);
	return /* @__PURE__ */ import_jsx_runtime.jsx("canvas", {
		ref: canvasRef,
		className: "absolute inset-0 w-full h-full pointer-events-none",
		"aria-hidden": "true"
	});
}
// src/components/OpticalTray.tsx
var EMITTER_ANGLE$1 = {
	E: 0,
	S: 90,
	W: 180,
	N: 270
};
function getDragAccentColor(item) {
	if (item.kind === "mirror") return "#00E5FF";
	if (item.kind === "filter") return BEAM_PALETTES[item.initialColor].hex;
	if (item.kind === "absorber") return "#FFAE2B";
	if (item.kind === "combiner") return "#C084FC";
	return getPortalPalette(item.pairId).main;
}
function TrayIcon({ item, className = "w-8 h-8" }) {
	if (item.kind === "mirror") {
		const angle = item.initial === "/" ? -45 : 45;
		return /* @__PURE__ */ import_jsx_runtime.jsxs("svg", {
			viewBox: "-0.5 -0.5 1 1",
			className,
			"aria-hidden": "true",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
				cx: "0",
				cy: "0",
				r: "0.33",
				fill: "none",
				stroke: "rgba(145, 175, 225, 0.22)",
				strokeWidth: "0.022"
			}), /* @__PURE__ */ import_jsx_runtime.jsxs("g", {
				transform: `rotate(${angle})`,
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("rect", {
					x: "-0.31",
					y: "-0.062",
					width: "0.62",
					height: "0.124",
					rx: "0.062",
					fill: "#CFE4FA",
					stroke: "#FFFFFF",
					strokeWidth: "0.02"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("line", {
					x1: "-0.23",
					y1: "-0.015",
					x2: "0.23",
					y2: "-0.015",
					stroke: "#FFFFFF",
					strokeWidth: "0.028",
					strokeLinecap: "round"
				})]
			})]
		});
	}
	if (item.kind === "filter") {
		const pal = BEAM_PALETTES[item.initialColor];
		return /* @__PURE__ */ import_jsx_runtime.jsxs("svg", {
			viewBox: "-0.5 -0.5 1 1",
			className,
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
					cx: "0",
					cy: "0",
					r: "0.29",
					fill: pal.hex,
					fillOpacity: "0.28",
					stroke: pal.brightHex,
					strokeWidth: "0.042"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("line", {
					x1: "-0.11",
					y1: "-0.11",
					x2: "0.11",
					y2: "0.11",
					stroke: "#FFFFFF",
					strokeOpacity: "0.68",
					strokeWidth: "0.036",
					strokeLinecap: "round"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
					cx: "0",
					cy: "0",
					r: "0.095",
					fill: pal.hex,
					stroke: "#FFFFFF",
					strokeWidth: "0.022"
				})
			]
		});
	}
	if (item.kind === "absorber") {
		const req = item.requiredHits ?? 1;
		return /* @__PURE__ */ import_jsx_runtime.jsxs("svg", {
			viewBox: "-0.5 -0.5 1 1",
			className,
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
					cx: "0",
					cy: "0",
					r: "0.27",
					fill: "#141B29",
					stroke: req > 1 ? "#6A85B5" : "#4E6282",
					strokeWidth: "0.042"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
					cx: "0",
					cy: "0",
					r: "0.105",
					fill: "#FFAE2B"
				}),
				req > 1 && Array.from({ length: req }, (_, i) => {
					const a = -Math.PI / 2 + i * 2 * Math.PI / req;
					return /* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: Math.cos(a) * .205,
						cy: Math.sin(a) * .205,
						r: "0.045",
						fill: "#0B1018",
						stroke: "#FFD86B",
						strokeWidth: "0.02"
					}, i);
				}),
				item.emitDirs.map((dir) => /* @__PURE__ */ import_jsx_runtime.jsx("g", {
					transform: `rotate(${EMITTER_ANGLE$1[dir]})`,
					children: /* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
						points: "0.3,-0.085 0.43,0 0.3,0.085",
						fill: "#FFAE2B"
					})
				}, dir))
			]
		});
	}
	if (item.kind === "combiner") return /* @__PURE__ */ import_jsx_runtime.jsxs("svg", {
		viewBox: "-0.5 -0.5 1 1",
		className,
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
				points: "-0.12,-0.28 0.12,-0.28 0.28,-0.12 0.28,0.12 0.12,0.28 -0.12,0.28 -0.28,0.12 -0.28,-0.12",
				fill: "#151C2A",
				stroke: "#A78BFA",
				strokeWidth: "0.042",
				strokeLinejoin: "round"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
				cx: "-0.115",
				cy: "-0.105",
				r: "0.056",
				fill: "#FF3B5C"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
				cx: "0.115",
				cy: "-0.105",
				r: "0.056",
				fill: "#3B82FF"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
				cx: "0",
				cy: "0.105",
				r: "0.07",
				fill: "#C05BFF",
				stroke: "#FFFFFF",
				strokeWidth: "0.02"
			}),
			item.emitDirs.map((dir) => /* @__PURE__ */ import_jsx_runtime.jsx("g", {
				transform: `rotate(${EMITTER_ANGLE$1[dir]})`,
				children: /* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
					points: "0.3,-0.075 0.42,0 0.3,0.075",
					fill: "#D8B4FE"
				})
			}, dir))
		]
	});
	const pPal = getPortalPalette(item.pairId);
	return /* @__PURE__ */ import_jsx_runtime.jsxs("svg", {
		viewBox: "-0.5 -0.5 1 1",
		className,
		"aria-hidden": "true",
		children: [/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
			cx: "0",
			cy: "0",
			r: "0.29",
			fill: "none",
			stroke: pPal.main,
			strokeWidth: "0.05",
			strokeDasharray: "0.16 0.1"
		}), /* @__PURE__ */ import_jsx_runtime.jsx("circle", {
			cx: "0",
			cy: "0",
			r: "0.15",
			fill: pPal.main,
			fillOpacity: "0.68"
		})]
	});
}
function getItemLabel(item) {
	if (item.kind === "mirror") return "Mirror";
	if (item.kind === "filter") return "Filter";
	if (item.kind === "absorber") return (item.requiredHits ?? 1) > 1 ? `Core ×${item.requiredHits}` : "Absorber";
	if (item.kind === "combiner") return "Combiner";
	return `Portal ${item.pairId}`;
}
function OpticalTray({ items, placedItemIds, selectedItemId, hintItemId = null, trayRef, draggingItemId = null, draggingFromBoard = false, isReturnTarget = false, shouldSuppressClickRef, onSelectItem, onReturnItemById, onReturnAll, onItemPointerDown }) {
	if (items.length === 0) return null;
	const hasPlaced = placedItemIds.size > 0;
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		ref: trayRef,
		"data-testid": "optical-tray",
		className: `relative w-fit max-w-full flex items-center justify-center gap-2 p-2 rounded-[20px] border transition-all duration-200 animate-rise-fade ${isReturnTarget ? "border-[#7DF6FF]/80 bg-[#0E1E30]/95 shadow-[0_12px_34px_rgba(0,0,0,0.5),0_0_28px_rgba(0,229,255,0.28),inset_0_0_18px_rgba(0,229,255,0.12)] scale-[1.03]" : draggingFromBoard ? "border-[#7DF6FF]/38 bg-[#0C1422]/90 shadow-[0_10px_28px_rgba(0,0,0,0.44)]" : "border-white/[0.08] bg-[#0B1019]/84 shadow-[0_10px_28px_rgba(0,0,0,0.42),inset_0_1px_0_rgba(255,255,255,0.055)]"}`,
		children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: "flex items-center justify-center gap-2 overflow-x-auto no-scrollbar",
			children: items.map((item) => {
				const isPlaced = placedItemIds.has(item.id);
				const isSelected = selectedItemId === item.id;
				const isHinted = hintItemId === item.id && !isPlaced;
				const isDraggingThis = draggingItemId === item.id;
				const isReturnSlot = isReturnTarget && isDraggingThis && isPlaced;
				const accent = getDragAccentColor(item);
				return /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					type: "button",
					"data-sound": "custom",
					"data-testid": `tray-${item.id}`,
					"data-placed": isPlaced ? "true" : "false",
					"data-selected": isSelected ? "true" : "false",
					onPointerDown: (e) => {
						if (!isPlaced && e.button === 0) onItemPointerDown?.(item, e);
					},
					onClick: () => {
						if (shouldSuppressClickRef?.current) {
							shouldSuppressClickRef.current = false;
							return;
						}
						if (isPlaced) onReturnItemById?.(item.id);
						else onSelectItem(isSelected ? null : item.id);
					},
					style: isSelected && !isPlaced ? {
						borderColor: `${accent}B8`,
						backgroundColor: `${accent}18`,
						boxShadow: `0 0 18px ${accent}28`
					} : void 0,
					className: `group relative flex flex-col items-center justify-center w-[66px] sm:w-[76px] h-[56px] sm:h-[62px] px-1.5 sm:px-2 rounded-[14px] border transition-all duration-200 shrink-0 select-none ${isPlaced ? isReturnSlot ? "border-[#7DF6FF]/85 bg-[#00E5FF]/[0.16] text-white shadow-[0_0_16px_rgba(0,229,255,0.28)] scale-[1.03]" : "border-dashed border-white/[0.1] bg-white/[0.015] text-[#64748B] hover:border-white/[0.22] hover:bg-white/[0.045] hover:text-[#CBD5E1] cursor-pointer" : isDraggingThis ? "touch-none border-dashed border-[#7DF6FF]/45 bg-[#00E5FF]/[0.03] opacity-35 scale-95 cursor-grabbing" : isSelected ? "touch-none text-white cursor-grab active:cursor-grabbing" : isHinted ? "touch-none border-[#00E5FF]/65 bg-[#00E5FF]/[0.08] text-white animate-pulse cursor-grab active:cursor-grabbing" : "touch-none border-white/[0.09] bg-[#121A29]/92 text-[#D2DDF0] hover:border-white/[0.24] hover:bg-[#192336] hover:-translate-y-0.5 active:scale-[0.94] cursor-grab active:cursor-grabbing"}`,
					title: isPlaced ? `Tap to recall ${getItemLabel(item)}` : `Drag or tap ${getItemLabel(item)}`,
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: `transition-all duration-200 ${isPlaced ? isReturnSlot ? "opacity-0 scale-75" : "opacity-28 scale-90 group-hover:opacity-65 group-hover:scale-95" : isDraggingThis ? "opacity-45 scale-90" : "group-hover:scale-105"}`,
							children: /* @__PURE__ */ import_jsx_runtime.jsx(TrayIcon, {
								item,
								className: "w-7 h-7"
							})
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: `mt-1 text-[10px] font-medium tracking-tight leading-none whitespace-nowrap transition-opacity ${isPlaced ? isReturnSlot ? "opacity-0" : "opacity-65" : ""}`,
							children: getItemLabel(item)
						}),
						isSelected && !isPlaced && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
							"aria-hidden": "true",
							className: "absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full",
							style: {
								backgroundColor: accent,
								boxShadow: `0 0 6px ${accent}`
							}
						})
					]
				}, item.id);
			})
		}), hasPlaced && onReturnAll && /* @__PURE__ */ import_jsx_runtime.jsx("button", {
			type: "button",
			onClick: onReturnAll,
			"aria-label": "Return all placed items to tray",
			title: "Return all items",
			className: `shrink-0 w-9 h-9 rounded-xl flex items-center justify-center border border-white/[0.08] bg-white/[0.03] text-[#8FA2BF] hover:text-white hover:border-white/[0.2] hover:bg-white/[0.08] active:scale-90 transition-all cursor-pointer ${isReturnTarget ? "opacity-20 pointer-events-none" : ""}`,
			children: /* @__PURE__ */ import_jsx_runtime.jsx(RotateCcw, { className: "w-3.5 h-3.5" })
		})]
	});
}
// src/components/BoardView.tsx
var EMITTER_ANGLE = {
	E: 0,
	S: 90,
	W: 180,
	N: 270
};
function clamp01(v) {
	return v < 0 ? 0 : v > 1 ? 1 : v;
}
function BoardView({ level, mirrors, filters = {}, placed = {}, selectedTrayItemId = null, simulation, simTime, interactive = true, nearMiss = null, hintTarget = null, victoryBurst = false, liveEditTick = 0, bedRef, activeDrag = null, recentDrop = null, shouldSuppressClickRef, onToggleMirror, onCycleFilter, onPlaceItem, onReturnPlacedItem, onPlacedPointerDown }) {
	const size = level.size;
	const [tapHoverCell, setTapHoverCell] = import_react.useState(null);
	const effectiveLevel = import_react.useMemo(() => buildEffectiveLevel(level, placed), [level, placed]);
	const trayById = import_react.useMemo(() => {
		const map = {};
		for (const item of level.tray ?? []) map[item.id] = item;
		return map;
	}, [level.tray]);
	const mirrorGlowMap = import_react.useMemo(() => {
		const map = {};
		if (!simulation || simTime <= 0) return map;
		for (const seg of simulation.segments) {
			if (seg.exitsGrid || simTime < seg.endTime) continue;
			const k = cellKey(Math.round(seg.toX), Math.round(seg.toY));
			const orient = mirrors[k];
			if (!orient) continue;
			const colorHex = seg.sourceKind === "absorber" && seg.color === "white" ? "#FFAE2B" : BEAM_PALETTES[seg.color].hex;
			if (!map[k]) map[k] = {
				colorHex,
				outDirs: []
			};
			const outDir = reflectDir(seg.dir, orient);
			if (!map[k].outDirs.some((d) => d.dir === outDir && d.colorHex === colorHex)) map[k].outDirs.push({
				dir: outDir,
				colorHex
			});
		}
		return map;
	}, [
		mirrors,
		simulation,
		simTime
	]);
	const hasAnyActiveBeam = Boolean(simulation && simTime > 0);
	const hasChargedAbsorber = import_react.useMemo(() => {
		if (!simulation) return false;
		return Object.values(simulation.absorberFireTimes).some((t) => simTime >= t);
	}, [simulation, simTime]);
	const hintKey = hintTarget?.key ?? null;
	const isGhostPlaceHint = hintTarget?.kind === "place";
	const isDragging = Boolean(activeDrag);
	const dragAccent = activeDrag ? getDragAccentColor(activeDrag.item) : "#00E5FF";
	const dragFromKey = activeDrag?.fromCell ? cellKey(activeDrag.fromCell.x, activeDrag.fromCell.y) : null;
	const showEmptySlots = interactive && (Boolean(selectedTrayItemId) || isDragging);
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "relative w-full aspect-square select-none rounded-[26px] p-2.5 board-chassis",
		"data-testid": "laser-board",
		"data-grid-size": size,
		"data-solved": simulation?.solved ? "true" : "false",
		"data-dragging": isDragging ? "true" : "false",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			ref: bedRef,
			className: "relative w-full h-full rounded-[18px] overflow-hidden border transition-all duration-300",
			style: {
				background: "radial-gradient(circle at 50% 48%, #121926 0%, #0B0F18 68%, #080B12 100%)",
				borderColor: victoryBurst ? "rgba(123, 246, 255, 0.55)" : isDragging ? `${dragAccent}66` : hasChargedAbsorber ? "rgba(255, 174, 43, 0.26)" : hasAnyActiveBeam ? "rgba(0, 229, 255, 0.22)" : "rgba(130, 160, 210, 0.11)",
				boxShadow: victoryBurst ? "inset 0 0 64px rgba(0, 229, 255, 0.18), 0 0 36px rgba(0, 229, 255, 0.18)" : isDragging ? `inset 0 0 46px ${dragAccent}1A` : hasAnyActiveBeam ? "inset 0 0 42px rgba(0, 190, 255, 0.08)" : "inset 0 2px 18px rgba(0, 0, 0, 0.72)"
			},
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("svg", {
					viewBox: `0 0 ${size} ${size}`,
					className: "absolute inset-0 w-full h-full pointer-events-none",
					shapeRendering: "geometricPrecision",
					"aria-hidden": "true",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("g", {
							stroke: "rgba(130, 160, 210, 0.075)",
							strokeWidth: "0.012",
							children: Array.from({ length: size - 1 }, (_, i) => /* @__PURE__ */ import_jsx_runtime.jsxs(import_react.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("line", {
								x1: i + 1,
								y1: .18,
								x2: i + 1,
								y2: size - .18
							}), /* @__PURE__ */ import_jsx_runtime.jsx("line", {
								x1: .18,
								y1: i + 1,
								x2: size - .18,
								y2: i + 1
							})] }, `line-${i}`))
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("g", {
							fill: "rgba(155, 185, 230, 0.16)",
							children: Array.from({ length: size }, (_, y) => Array.from({ length: size }, (_, x) => /* @__PURE__ */ import_jsx_runtime.jsx("circle", {
								cx: x + .5,
								cy: y + .5,
								r: "0.019"
							}, `dot-${x}-${y}`)))
						}),
						isGhostPlaceHint && hintKey && (() => {
							const [hx, hy] = hintKey.split(",").map(Number);
							if (Number.isNaN(hx) || Number.isNaN(hy)) return null;
							return /* @__PURE__ */ import_jsx_runtime.jsxs("g", {
								transform: `translate(${hx + .5}, ${hy + .5})`,
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
									cx: "0",
									cy: "0",
									r: "0.39",
									fill: "rgba(0, 229, 255, 0.08)",
									stroke: "#7DF6FF",
									strokeWidth: "0.022",
									strokeDasharray: "0.1 0.09",
									className: "animate-slow-spin"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("circle", {
									cx: "0",
									cy: "0",
									r: "0.24",
									fill: "none",
									stroke: "#00E5FF",
									strokeWidth: "0.018",
									className: "animate-emitter-beacon"
								})]
							});
						})()
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx(LaserCanvas, {
					gridSize: size,
					simulation,
					simTime,
					mirrors,
					nearMiss,
					victoryBurst,
					liveEditTick
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("svg", {
					viewBox: `0 0 ${size} ${size}`,
					className: "absolute inset-0 w-full h-full pointer-events-none",
					shapeRendering: "geometricPrecision",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("defs", { children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("linearGradient", {
							id: "orb-metal",
							x1: "0",
							y1: "0",
							x2: "1",
							y2: "1",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("stop", {
									offset: "0%",
									stopColor: "#3B4963"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("stop", {
									offset: "55%",
									stopColor: "#1E2738"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("stop", {
									offset: "100%",
									stopColor: "#101622"
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("linearGradient", {
							id: "hex-top",
							x1: "0",
							y1: "0",
							x2: "1",
							y2: "1",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("stop", {
									offset: "0%",
									stopColor: "#2F3A4F"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("stop", {
									offset: "50%",
									stopColor: "#1C2433"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("stop", {
									offset: "100%",
									stopColor: "#10151F"
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("linearGradient", {
							id: "mirror-clean",
							x1: "0",
							y1: "0",
							x2: "0",
							y2: "1",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("stop", {
									offset: "0%",
									stopColor: "#FFFFFF"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("stop", {
									offset: "48%",
									stopColor: "#CFE4FA"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("stop", {
									offset: "100%",
									stopColor: "#8AAAD1"
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("radialGradient", {
							id: "abs-core-off",
							cx: "38%",
							cy: "35%",
							r: "65%",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("stop", {
								offset: "0%",
								stopColor: "#465878"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("stop", {
								offset: "100%",
								stopColor: "#141B29"
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("radialGradient", {
							id: "abs-core-on",
							cx: "45%",
							cy: "40%",
							r: "60%",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("stop", {
									offset: "0%",
									stopColor: "#FFFFFF"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("stop", {
									offset: "42%",
									stopColor: "#FFD86B"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("stop", {
									offset: "100%",
									stopColor: "#FF7A00"
								})
							]
						}),
						Object.keys(BEAM_PALETTES).map((col) => {
							const p = BEAM_PALETTES[col];
							return /* @__PURE__ */ import_jsx_runtime.jsxs(import_react.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("radialGradient", {
								id: `emit-halo-${col}`,
								cx: "50%",
								cy: "50%",
								r: "50%",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("stop", {
										offset: "0%",
										stopColor: p.hex,
										stopOpacity: "0.46"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("stop", {
										offset: "48%",
										stopColor: p.hex,
										stopOpacity: "0.14"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("stop", {
										offset: "100%",
										stopColor: p.hex,
										stopOpacity: "0"
									})
								]
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("linearGradient", {
								id: `emit-aim-${col}`,
								x1: "0",
								y1: "0",
								x2: "1",
								y2: "0",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("stop", {
										offset: "0%",
										stopColor: p.brightHex,
										stopOpacity: "0.58"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("stop", {
										offset: "55%",
										stopColor: p.hex,
										stopOpacity: "0.14"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("stop", {
										offset: "100%",
										stopColor: p.hex,
										stopOpacity: "0"
									})
								]
							})] }, `emit-defs-${col}`);
						})
					] }), effectiveLevel.cells.map((cell) => {
						const cx = cell.x + .5;
						const cy = cell.y + .5;
						const k = cellKey(cell.x, cell.y);
						const isPlacedByPlayer = Boolean(placed[k]);
						if (cell.kind === "obstacle") return /* @__PURE__ */ import_jsx_runtime.jsxs("g", {
							transform: `translate(${cx}, ${cy})`,
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
									points: "0,-0.33 0.29,-0.165 0.29,0.165 0,0.33 -0.29,0.165 -0.29,-0.165",
									transform: "translate(0, 0.035)",
									fill: "#000000",
									fillOpacity: "0.52"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
									points: "0,-0.33 0.29,-0.165 0.29,0.165 0,0.33 -0.29,0.165 -0.29,-0.165",
									fill: "url(#hex-top)",
									stroke: "#485773",
									strokeWidth: "0.02",
									strokeLinejoin: "round"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
									points: "0,-0.2 0.175,-0.1 0.175,0.1 0,0.2 -0.175,0.1 -0.175,-0.1",
									fill: "#10151F",
									stroke: "#2B364B",
									strokeWidth: "0.015",
									strokeLinejoin: "round"
								})
							]
						}, k);
						if (cell.kind === "emitter") {
							const rot = EMITTER_ANGLE[cell.dir];
							const firing = Boolean(simulation && simTime > 0);
							const eColor = cell.color ?? "white";
							const pal = BEAM_PALETTES[eColor];
							return /* @__PURE__ */ import_jsx_runtime.jsxs("g", {
								transform: `translate(${cx}, ${cy}) rotate(${rot})`,
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
										cx: "-0.02",
										cy: "0",
										r: firing ? .6 : .54,
										fill: `url(#emit-halo-${eColor})`,
										className: "animate-energy-breath"
									}),
									!firing && /* @__PURE__ */ import_jsx_runtime.jsx("circle", {
										cx: "-0.06",
										cy: "0",
										r: "0.27",
										fill: "none",
										stroke: pal.hex,
										strokeWidth: "0.018",
										className: "animate-emitter-beacon"
									}),
									!firing && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
										points: "0.33,-0.08 0.62,-0.16 0.62,0.16 0.33,0.08",
										fill: `url(#emit-aim-${eColor})`
									}), /* @__PURE__ */ import_jsx_runtime.jsx("polyline", {
										points: "0.44,-0.055 0.505,0 0.44,0.055",
										fill: "none",
										stroke: pal.brightHex,
										strokeWidth: "0.018",
										strokeOpacity: "0.86",
										strokeLinecap: "round",
										strokeLinejoin: "round"
									})] }),
									/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
										cx: "-0.04",
										cy: "0.035",
										r: "0.27",
										fill: "#000000",
										fillOpacity: "0.52"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("path", {
										d: "M -0.02 -0.22 L 0.34 -0.11 L 0.34 0.11 L -0.02 0.22 Z",
										fill: "url(#orb-metal)",
										stroke: pal.strokeHex,
										strokeOpacity: firing ? 1 : .8,
										strokeWidth: "0.021",
										strokeLinejoin: "round"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
										cx: "-0.06",
										cy: "0",
										r: "0.26",
										fill: "url(#orb-metal)",
										stroke: pal.hex,
										strokeOpacity: firing ? 1 : .9,
										strokeWidth: firing ? .026 : .024
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
										cx: "-0.06",
										cy: "0",
										r: "0.145",
										fill: "#071522",
										stroke: pal.hex,
										strokeOpacity: firing ? .72 : .45,
										strokeWidth: "0.014"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
										cx: "-0.06",
										cy: "0",
										r: firing ? .102 : .088,
										fill: pal.hex,
										className: "animate-energy-breath"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
										cx: "-0.06",
										cy: "0",
										r: firing ? .048 : .04,
										fill: "#FFFFFF"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("ellipse", {
										cx: "0.34",
										cy: "0",
										rx: firing ? .056 : .042,
										ry: firing ? .105 : .088,
										fill: firing ? "#FFFFFF" : pal.brightHex
									})
								]
							}, k);
						}
						if (cell.kind === "target") {
							const hitTime = simulation?.targetHitTimes[k];
							const isLit = hitTime !== void 0 && simTime >= hitTime;
							const isWrongColor = Boolean(simulation?.wrongColorTargets.includes(k) && !isLit && simTime > 0);
							const pulseActive = isLit && hitTime !== void 0 && simTime <= hitTime + .72;
							const reqColor = cell.requiredColor ?? "white";
							const pal = BEAM_PALETTES[reqColor];
							const hasColorReq = reqColor !== "white";
							return /* @__PURE__ */ import_jsx_runtime.jsxs("g", {
								transform: `translate(${cx}, ${cy})`,
								children: [
									pulseActive && /* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
										points: "0,-0.32 0.32,0 0,0.32 -0.32,0",
										fill: "none",
										stroke: pal.brightHex,
										strokeWidth: "0.03",
										className: "animate-pulse-ring"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
										cx: "0",
										cy: "0",
										r: "0.34",
										fill: "none",
										stroke: isWrongColor ? "#FF6B8A" : isLit ? pal.hex : hasColorReq ? pal.hex : "rgba(130, 160, 210, 0.24)",
										strokeOpacity: isLit ? 1 : hasColorReq ? .65 : 1,
										strokeWidth: isLit ? .024 : hasColorReq ? .02 : .014,
										strokeDasharray: hasColorReq ? "0.24 0.1" : "0.28 0.255",
										className: isLit ? "animate-slow-spin" : ""
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("g", {
										className: isLit ? "animate-energy-breath" : "",
										children: [
											/* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
												points: "0,-0.26 0.23,0 0,0",
												fill: isLit ? pal.brightHex : hasColorReq ? pal.hex : "#C9DCF5",
												fillOpacity: isLit ? .95 : hasColorReq ? .34 : .28
											}),
											/* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
												points: "0,-0.26 -0.23,0 0,0",
												fill: isLit ? pal.hex : hasColorReq ? pal.hex : "#7892B8",
												fillOpacity: isLit ? .85 : hasColorReq ? .2 : .24
											}),
											/* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
												points: "0,0.26 0.23,0 0,0",
												fill: isLit ? pal.hex : hasColorReq ? pal.hex : "#647DA3",
												fillOpacity: isLit ? .88 : hasColorReq ? .22 : .2
											}),
											/* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
												points: "0,0.26 -0.23,0 0,0",
												fill: isLit ? pal.brightHex : hasColorReq ? pal.hex : "#A4C0E6",
												fillOpacity: isLit ? .92 : hasColorReq ? .3 : .25
											}),
											/* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
												points: "0,-0.26 0.23,0 0,0.26 -0.23,0",
												fill: "none",
												stroke: isLit ? "#FFFFFF" : hasColorReq ? pal.brightHex : "#C9DCF5",
												strokeOpacity: isLit ? 1 : .85,
												strokeWidth: isLit ? .025 : .017,
												strokeLinejoin: "round"
											}),
											/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
												cx: "0",
												cy: "0",
												r: isLit ? .068 : hasColorReq ? .048 : .036,
												fill: isLit ? "#FFFFFF" : hasColorReq ? pal.hex : "#FFFFFF",
												fillOpacity: isLit ? 1 : .82
											})
										]
									})
								]
							}, k);
						}
						if (cell.kind === "filter") {
							const activeCol = filters[k] ?? cell.initialColor;
							const pal = BEAM_PALETTES[activeCol];
							const isHinted = hintTarget?.kind === "filter" && hintKey === k;
							const isFixed = Boolean(cell.fixed);
							const isLifted = dragFromKey === k;
							const justDroppedSvg = recentDrop?.key === k;
							return /* @__PURE__ */ import_jsx_runtime.jsx("g", {
								transform: `translate(${cx}, ${cy})`,
								style: {
									opacity: isLifted ? .22 : 1,
									transition: "opacity 140ms ease"
								},
								children: /* @__PURE__ */ import_jsx_runtime.jsxs("g", {
									className: justDroppedSvg ? "animate-piece-drop" : void 0,
									children: [
										isHinted && /* @__PURE__ */ import_jsx_runtime.jsx("circle", {
											cx: "0",
											cy: "0",
											r: "0.41",
											fill: "none",
											stroke: pal.brightHex,
											strokeWidth: "0.022",
											strokeDasharray: "0.1 0.09",
											className: "animate-slow-spin"
										}),
										isPlacedByPlayer && /* @__PURE__ */ import_jsx_runtime.jsx("circle", {
											cx: "0",
											cy: "0",
											r: "0.36",
											fill: "none",
											stroke: "rgba(125, 246, 255, 0.38)",
											strokeWidth: "0.014",
											strokeDasharray: "0.08 0.08"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
											cx: "0",
											cy: "0",
											r: "0.34",
											fill: pal.hex,
											opacity: "0.15"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
											cx: "0",
											cy: "0",
											r: "0.24",
											fill: pal.hex,
											fillOpacity: "0.26",
											stroke: pal.brightHex,
											strokeWidth: isFixed ? .024 : .02
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("line", {
											x1: "-0.11",
											y1: "-0.11",
											x2: "0.11",
											y2: "0.11",
											stroke: "#FFFFFF",
											strokeOpacity: "0.52",
											strokeWidth: "0.022",
											strokeLinecap: "round"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
											cx: "0",
											cy: "0",
											r: "0.085",
											fill: pal.hex,
											stroke: "#FFFFFF",
											strokeWidth: "0.015"
										}),
										isFixed ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
											cx: "-0.24",
											cy: "0",
											r: "0.036",
											fill: "#232D40",
											stroke: pal.brightHex,
											strokeWidth: "0.012"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("circle", {
											cx: "0.24",
											cy: "0",
											r: "0.036",
											fill: "#232D40",
											stroke: pal.brightHex,
											strokeWidth: "0.012"
										})] }) : /* @__PURE__ */ import_jsx_runtime.jsx("g", {
											transform: "translate(0, 0.31)",
											children: [
												"red",
												"blue",
												"yellow"
											].map((dotCol, di) => /* @__PURE__ */ import_jsx_runtime.jsx("circle", {
												cx: (di - 1) * .09,
												cy: "0",
												r: dotCol === activeCol ? .028 : .018,
												fill: BEAM_PALETTES[dotCol].hex,
												opacity: dotCol === activeCol ? 1 : .45
											}, dotCol))
										})
									]
								})
							}, justDroppedSvg ? `${k}-${recentDrop.tick}` : k);
						}
						if (cell.kind === "portal") {
							const pPal = getPortalPalette(cell.pairId);
							const triggerTime = simulation?.portalTriggerTimes[k];
							const isTriggered = triggerTime !== void 0 && simTime >= triggerTime;
							const isLifted = dragFromKey === k;
							const justDroppedSvg = recentDrop?.key === k;
							return /* @__PURE__ */ import_jsx_runtime.jsx("g", {
								transform: `translate(${cx}, ${cy})`,
								style: {
									opacity: isLifted ? .22 : 1,
									transition: "opacity 140ms ease"
								},
								children: /* @__PURE__ */ import_jsx_runtime.jsxs("g", {
									className: justDroppedSvg ? "animate-piece-drop" : void 0,
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
											cx: "0",
											cy: "0",
											r: "0.39",
											fill: pPal.main,
											opacity: isTriggered ? .28 : .14
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
											cx: "0",
											cy: "0",
											r: "0.31",
											fill: "none",
											stroke: pPal.main,
											strokeWidth: "0.026",
											strokeDasharray: "0.16 0.12",
											className: "animate-slow-spin"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
											cx: "0",
											cy: "0",
											r: "0.22",
											fill: "#090D16",
											stroke: pPal.soft,
											strokeWidth: "0.02"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
											cx: "0",
											cy: "0",
											r: isTriggered ? .12 : .09,
											fill: pPal.main,
											opacity: isTriggered ? .92 : .65
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("text", {
											x: "0",
											y: "0.036",
											textAnchor: "middle",
											fontSize: "0.13",
											fontWeight: "700",
											fill: "#FFFFFF",
											opacity: "0.95",
											children: cell.pairId
										})
									]
								})
							}, justDroppedSvg ? `${k}-${recentDrop.tick}` : k);
						}
						if (cell.kind === "absorber") {
							const requiredHits = cell.requiredHits ?? 1;
							const hitCount = simTime > 0 ? simulation?.absorberHitCounts[k] ?? 0 : 0;
							const hitTime = simulation?.absorberHitTimes[k];
							const fireTime = simulation?.absorberFireTimes[k];
							let charge = 0;
							if (hitTime !== void 0 && simTime >= hitTime) charge = requiredHits > 1 ? Math.min(1, hitCount / requiredHits) : clamp01((simTime - hitTime) / ABSORBER_CHARGE_DURATION);
							const isCharged = fireTime !== void 0 && simTime >= fireTime;
							const justFired = isCharged && fireTime !== void 0 && simTime <= fireTime + .65;
							const ringR = .265;
							const circ = 2 * Math.PI * ringR;
							const dashOffset = circ * (1 - charge);
							const isUnchargedFocus = (nearMiss?.kind === "uncharged-absorber" || nearMiss?.kind === "overcharge-partial") && nearMiss.focusPoint?.x === cell.x && nearMiss.focusPoint?.y === cell.y;
							const isLifted = dragFromKey === k;
							const justDroppedSvg = recentDrop?.key === k;
							return /* @__PURE__ */ import_jsx_runtime.jsx("g", {
								transform: `translate(${cx}, ${cy})`,
								style: {
									opacity: isLifted ? .22 : 1,
									transition: "opacity 140ms ease"
								},
								children: /* @__PURE__ */ import_jsx_runtime.jsxs("g", {
									className: justDroppedSvg ? "animate-piece-drop" : void 0,
									children: [
										isPlacedByPlayer && /* @__PURE__ */ import_jsx_runtime.jsx("circle", {
											cx: "0",
											cy: "0",
											r: "0.39",
											fill: "none",
											stroke: "rgba(125, 246, 255, 0.36)",
											strokeWidth: "0.014",
											strokeDasharray: "0.08 0.08"
										}),
										isUnchargedFocus && !isCharged && /* @__PURE__ */ import_jsx_runtime.jsx("circle", {
											cx: "0",
											cy: "0",
											r: "0.41",
											fill: "none",
											stroke: "#FFAE2B",
											strokeWidth: "0.022",
											strokeDasharray: "0.14 0.12",
											className: "animate-emitter-beacon"
										}),
										justFired && /* @__PURE__ */ import_jsx_runtime.jsx("circle", {
											cx: "0",
											cy: "0",
											r: "0.32",
											fill: "none",
											stroke: "#FFCE54",
											strokeWidth: "0.036",
											className: "animate-pulse-ring"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
											cx: "0",
											cy: "0.035",
											r: "0.295",
											fill: "#000000",
											fillOpacity: "0.52"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
											cx: "0",
											cy: "0",
											r: "0.29",
											fill: isCharged ? "#291E0D" : "#121824",
											stroke: isCharged ? "#FFAE2B" : requiredHits > 1 ? "#58719C" : "#35435C",
											strokeWidth: "0.022"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
											cx: "0",
											cy: "0",
											r: ringR,
											fill: "none",
											stroke: "rgba(120, 145, 190, 0.16)",
											strokeWidth: "0.036"
										}),
										charge > 0 && /* @__PURE__ */ import_jsx_runtime.jsx("circle", {
											cx: "0",
											cy: "0",
											r: ringR,
											fill: "none",
											stroke: isCharged ? "#FFD86B" : "#FFAE2B",
											strokeWidth: "0.042",
											strokeLinecap: "round",
											strokeDasharray: circ,
											strokeDashoffset: dashOffset,
											transform: "rotate(-90)"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
											cx: "0",
											cy: "0",
											r: isCharged ? .16 : .125,
											fill: isCharged ? "url(#abs-core-on)" : "url(#abs-core-off)",
											stroke: isCharged ? "#FFFFFF" : charge > 0 ? "#FFAE2B" : "#4E6282",
											strokeWidth: "0.016"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
											cx: "0",
											cy: "0",
											r: isCharged ? .068 : .04,
											fill: isCharged ? "#FFFFFF" : charge > 0 ? "#FFD166" : "#7388AB"
										}),
										requiredHits > 1 && Array.from({ length: requiredHits }, (_, pi) => {
											const angle = -Math.PI / 2 + pi * 2 * Math.PI / requiredHits;
											const px = Math.cos(angle) * .21;
											const py = Math.sin(angle) * .21;
											const filled = pi < hitCount;
											return /* @__PURE__ */ import_jsx_runtime.jsx("circle", {
												cx: px,
												cy: py,
												r: "0.036",
												fill: filled ? "#FFD86B" : "#0B1018",
												stroke: filled ? "#FFFFFF" : "#FFAE2B",
												strokeWidth: "0.013"
											}, pi);
										}),
										cell.emitDirs.map((dir) => /* @__PURE__ */ import_jsx_runtime.jsx("g", {
											transform: `rotate(${EMITTER_ANGLE[dir]})`,
											children: /* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
												points: "0.33,-0.075 0.435,0 0.33,0.075",
												fill: isCharged ? "#FFFFFF" : "#FFAE2B",
												fillOpacity: isCharged ? 1 : .88,
												stroke: isCharged ? "#FFAE2B" : "none",
												strokeWidth: "0.014",
												strokeLinejoin: "round"
											})
										}, dir))
									]
								})
							}, justDroppedSvg ? `${k}-${recentDrop.tick}` : k);
						}
						if (cell.kind === "combiner") {
							const inCols = simTime > 0 ? simulation?.combinerInputColors[k] ?? [] : [];
							const outCol = simulation?.combinerOutputColor[k];
							const fireTime = simulation?.combinerFireTimes[k];
							const isCharged = fireTime !== void 0 && simTime >= fireTime && Boolean(outCol);
							const outPal = outCol ? BEAM_PALETTES[outCol] : null;
							const isFocus = nearMiss?.kind === "combiner-partial" && nearMiss.focusPoint?.x === cell.x && nearMiss.focusPoint?.y === cell.y;
							const isLifted = dragFromKey === k;
							const justDroppedSvg = recentDrop?.key === k;
							return /* @__PURE__ */ import_jsx_runtime.jsx("g", {
								transform: `translate(${cx}, ${cy})`,
								style: {
									opacity: isLifted ? .22 : 1,
									transition: "opacity 140ms ease"
								},
								children: /* @__PURE__ */ import_jsx_runtime.jsxs("g", {
									className: justDroppedSvg ? "animate-piece-drop" : void 0,
									children: [
										isPlacedByPlayer && /* @__PURE__ */ import_jsx_runtime.jsx("circle", {
											cx: "0",
											cy: "0",
											r: "0.39",
											fill: "none",
											stroke: "rgba(125, 246, 255, 0.36)",
											strokeWidth: "0.014",
											strokeDasharray: "0.08 0.08"
										}),
										isFocus && !isCharged && /* @__PURE__ */ import_jsx_runtime.jsx("circle", {
											cx: "0",
											cy: "0",
											r: "0.41",
											fill: "none",
											stroke: "#C084FC",
											strokeWidth: "0.022",
											strokeDasharray: "0.12 0.1",
											className: "animate-emitter-beacon"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
											points: "-0.12,-0.28 0.12,-0.28 0.28,-0.12 0.28,0.12 0.12,0.28 -0.12,0.28 -0.28,0.12 -0.28,-0.12",
											fill: isCharged && outPal ? outPal.hex : "#131A26",
											fillOpacity: isCharged ? .28 : 1,
											stroke: isCharged && outPal ? outPal.brightHex : "#7C8FB3",
											strokeWidth: "0.024",
											strokeLinejoin: "round"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
											cx: "0",
											cy: "0",
											r: isCharged ? .125 : .088,
											fill: isCharged && outPal ? outPal.hex : "#1E293B",
											stroke: isCharged ? "#FFFFFF" : "#64748B",
											strokeWidth: "0.018"
										}),
										isCharged && /* @__PURE__ */ import_jsx_runtime.jsx("circle", {
											cx: "0",
											cy: "0",
											r: "0.048",
											fill: "#FFFFFF"
										}),
										[0, 1].map((di) => {
											const col = inCols[di];
											const dotFill = col ? BEAM_PALETTES[col].hex : "#0B0F18";
											return /* @__PURE__ */ import_jsx_runtime.jsx("circle", {
												cx: di === 0 ? -.165 : .165,
												cy: "-0.165",
												r: "0.04",
												fill: dotFill,
												stroke: col ? "#FFFFFF" : "#64748B",
												strokeWidth: "0.012"
											}, di);
										}),
										cell.emitDirs.map((dir) => /* @__PURE__ */ import_jsx_runtime.jsx("g", {
											transform: `rotate(${EMITTER_ANGLE[dir]})`,
											children: /* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
												points: "0.32,-0.07 0.42,0 0.32,0.07",
												fill: isCharged && outPal ? outPal.brightHex : "#C4B5FD",
												stroke: isCharged ? "#FFFFFF" : "none",
												strokeWidth: "0.012",
												strokeLinejoin: "round"
											})
										}, dir))
									]
								})
							}, justDroppedSvg ? `${k}-${recentDrop.tick}` : k);
						}
						if (cell.kind === "mirror") {
							const orientation = mirrors[k] ?? cell.initial;
							const angle = orientation === "/" ? -45 : 45;
							const indicatorAngle = orientation === "/" ? 0 : 90;
							const isFixed = Boolean(cell.fixed);
							const glow = mirrorGlowMap[k];
							const mirrorFill = glow ? glow.colorHex : "url(#mirror-clean)";
							const idleGuideStroke = "rgba(170, 200, 240, 0.42)";
							const isHinted = hintTarget?.kind === "mirror" && hintKey === k;
							const isLifted = dragFromKey === k;
							const justDroppedSvg = recentDrop?.key === k;
							return /* @__PURE__ */ import_jsx_runtime.jsx("g", {
								transform: `translate(${cx}, ${cy})`,
								style: {
									opacity: isLifted ? .22 : 1,
									transition: "opacity 140ms ease"
								},
								children: /* @__PURE__ */ import_jsx_runtime.jsxs("g", {
									className: justDroppedSvg ? "animate-piece-drop" : void 0,
									children: [
										isHinted && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
											cx: "0",
											cy: "0",
											r: "0.43",
											fill: "rgba(0, 229, 255, 0.08)",
											stroke: "#7DF6FF",
											strokeWidth: "0.022",
											strokeDasharray: "0.12 0.1",
											className: "animate-slow-spin"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("circle", {
											cx: "0",
											cy: "0",
											r: "0.39",
											fill: "none",
											stroke: "#00E5FF",
											strokeWidth: "0.018",
											className: "animate-emitter-beacon"
										})] }),
										isPlacedByPlayer && /* @__PURE__ */ import_jsx_runtime.jsx("circle", {
											cx: "0",
											cy: "0",
											r: "0.38",
											fill: "none",
											stroke: "rgba(125, 246, 255, 0.42)",
											strokeWidth: "0.015",
											strokeDasharray: "0.08 0.075"
										}),
										!glow && /* @__PURE__ */ import_jsx_runtime.jsxs("g", {
											style: {
												transform: `rotate(${indicatorAngle}deg)`,
												transformOrigin: "0px 0px",
												transformBox: "view-box",
												transition: "transform 190ms cubic-bezier(0.22, 1.28, 0.36, 1)"
											},
											children: [/* @__PURE__ */ import_jsx_runtime.jsxs("g", {
												stroke: idleGuideStroke,
												strokeWidth: "0.015",
												fill: "none",
												strokeLinecap: "round",
												strokeLinejoin: "round",
												children: [
													/* @__PURE__ */ import_jsx_runtime.jsx("path", { d: "M -0.275 -0.175 L -0.175 -0.175 L -0.175 -0.275" }),
													/* @__PURE__ */ import_jsx_runtime.jsx("polyline", { points: "-0.24 -0.205 -0.275 -0.175 -0.24 -0.145" }),
													/* @__PURE__ */ import_jsx_runtime.jsx("polyline", { points: "-0.205 -0.24 -0.175 -0.275 -0.145 -0.24" })
												]
											}), /* @__PURE__ */ import_jsx_runtime.jsxs("g", {
												stroke: idleGuideStroke,
												strokeWidth: "0.015",
												fill: "none",
												strokeLinecap: "round",
												strokeLinejoin: "round",
												children: [
													/* @__PURE__ */ import_jsx_runtime.jsx("path", { d: "M 0.275 0.175 L 0.175 0.175 L 0.175 0.275" }),
													/* @__PURE__ */ import_jsx_runtime.jsx("polyline", { points: "0.24 0.205 0.275 0.175 0.24 0.145" }),
													/* @__PURE__ */ import_jsx_runtime.jsx("polyline", { points: "0.205 0.24 0.175 0.275 0.145 0.24" })
												]
											})]
										}),
										glow?.outDirs.map(({ dir, colorHex }) => /* @__PURE__ */ import_jsx_runtime.jsx("g", {
											transform: `rotate(${EMITTER_ANGLE[dir]})`,
											children: /* @__PURE__ */ import_jsx_runtime.jsx("polyline", {
												points: "0.27,-0.07 0.36,0 0.27,0.07",
												fill: "none",
												stroke: colorHex,
												strokeWidth: "0.024",
												strokeLinecap: "round",
												strokeLinejoin: "round"
											})
										}, `${dir}-${colorHex}`)),
										isFixed ? /* @__PURE__ */ import_jsx_runtime.jsxs("g", {
											transform: `rotate(${angle})`,
											children: [
												/* @__PURE__ */ import_jsx_runtime.jsx("line", {
													x1: "-0.31",
													y1: "0.03",
													x2: "0.31",
													y2: "0.03",
													stroke: "#000000",
													strokeOpacity: "0.5",
													strokeWidth: "0.09",
													strokeLinecap: "round"
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx("rect", {
													x: "-0.33",
													y: "-0.044",
													width: "0.66",
													height: "0.088",
													rx: "0.044",
													fill: "#171E2B",
													stroke: glow ? "#FFFFFF" : "#4F6282",
													strokeWidth: "0.014"
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx("rect", {
													x: "-0.3",
													y: "-0.025",
													width: "0.6",
													height: "0.05",
													rx: "0.025",
													fill: mirrorFill
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
													cx: "-0.33",
													cy: "0",
													r: "0.052",
													fill: "#232D40",
													stroke: "#7A8FB3",
													strokeWidth: "0.016"
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
													cx: "-0.33",
													cy: "0",
													r: "0.018",
													fill: "#B5C7E3"
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
													cx: "0.33",
													cy: "0",
													r: "0.052",
													fill: "#232D40",
													stroke: "#7A8FB3",
													strokeWidth: "0.016"
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
													cx: "0.33",
													cy: "0",
													r: "0.018",
													fill: "#B5C7E3"
												})
											]
										}) : /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
											cx: "0",
											cy: "0",
											r: "0.34",
											fill: "none",
											stroke: glow ? glow.colorHex : "rgba(135, 165, 215, 0.16)",
											strokeOpacity: glow ? .5 : 1,
											strokeWidth: "0.013"
										}), /* @__PURE__ */ import_jsx_runtime.jsxs("g", {
											style: {
												transform: `rotate(${angle}deg)`,
												transformOrigin: "0px 0px",
												transformBox: "view-box",
												transition: "transform 190ms cubic-bezier(0.22, 1.28, 0.36, 1)"
											},
											children: [
												/* @__PURE__ */ import_jsx_runtime.jsx("rect", {
													x: "-0.32",
													y: "-0.02",
													width: "0.64",
													height: "0.09",
													rx: "0.045",
													fill: "#000000",
													fillOpacity: "0.45"
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx("rect", {
													x: "-0.32",
													y: "-0.046",
													width: "0.64",
													height: "0.092",
													rx: "0.046",
													fill: mirrorFill,
													stroke: glow ? "#FFFFFF" : "rgba(255, 255, 255, 0.6)",
													strokeWidth: glow ? .018 : .012
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx("line", {
													x1: "-0.26",
													y1: "-0.01",
													x2: "0.26",
													y2: "-0.01",
													stroke: "#FFFFFF",
													strokeWidth: "0.022",
													strokeLinecap: "round"
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
													cx: "0",
													cy: "0",
													r: "0.022",
													fill: glow ? glow.colorHex : "#4E6B94"
												})
											]
										})] })
									]
								})
							}, justDroppedSvg ? `${k}-${recentDrop.tick}` : k);
						}
						return null;
					})]
				}),
				recentDrop && (() => {
					const [rx, ry] = recentDrop.key.split(",").map(Number);
					if (Number.isNaN(rx) || Number.isNaN(ry)) return null;
					return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "pointer-events-none absolute flex items-center justify-center z-10",
						style: {
							left: `${rx / size * 100}%`,
							top: `${ry / size * 100}%`,
							width: `${100 / size}%`,
							height: `${100 / size}%`
						},
						children: /* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "w-[74%] h-[74%] rounded-2xl border-2 animate-drop-ripple",
							style: {
								borderColor: recentDrop.color,
								boxShadow: `0 0 18px ${recentDrop.color}`
							}
						})
					}, `ripple-${recentDrop.key}-${recentDrop.tick}`);
				})(),
				interactive && Array.from({ length: size }, (_, y) => Array.from({ length: size }, (_, x) => {
					const placeable = isPlaceableCell(level, placed, x, y);
					const isDragHover = isDragging && !activeDrag?.overTray && activeDrag?.hoverCell?.x === x && activeDrag?.hoverCell?.y === y;
					const isTapHover = !isDragging && Boolean(selectedTrayItemId) && tapHoverCell?.x === x && tapHoverCell?.y === y;
					if (!placeable) {
						if (!isDragHover || activeDrag?.fromCell?.x === x && activeDrag?.fromCell?.y === y) return null;
						return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "pointer-events-none absolute flex items-center justify-center z-20",
							style: {
								left: `${x / size * 100}%`,
								top: `${y / size * 100}%`,
								width: `${100 / size}%`,
								height: `${100 / size}%`
							},
							children: /* @__PURE__ */ import_jsx_runtime.jsx("span", { className: "w-[78%] h-[78%] rounded-xl border border-[#FF5C77]/50 bg-[#FF3B5C]/[0.08] transition-all duration-150" })
						}, `blocked-${x}-${y}`);
					}
					const isHovered = isDragHover || isTapHover;
					const previewItem = isDragHover && activeDrag ? activeDrag.item : isTapHover && selectedTrayItemId ? trayById[selectedTrayItemId] : null;
					return /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						"data-sound": "custom",
						"data-testid": `slot-${x}-${y}`,
						"data-snap-hover": isHovered ? "true" : "false",
						"aria-label": `Empty cell column ${x + 1}, row ${y + 1}`,
						onPointerEnter: () => {
							if (selectedTrayItemId && !isDragging) setTapHoverCell({
								x,
								y
							});
						},
						onPointerLeave: () => {
							setTapHoverCell((prev) => prev?.x === x && prev?.y === y ? null : prev);
						},
						onClick: () => {
							if (selectedTrayItemId) {
								onPlaceItem?.(selectedTrayItemId, x, y);
								setTapHoverCell(null);
							}
						},
						style: {
							left: `${x / size * 100}%`,
							top: `${y / size * 100}%`,
							width: `${100 / size}%`,
							height: `${100 / size}%`
						},
						className: `absolute flex items-center justify-center transition-colors ${selectedTrayItemId && !isDragging ? "cursor-copy" : "pointer-events-none"}`,
						children: (showEmptySlots || isHovered) && /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
							className: `relative flex items-center justify-center w-[76%] h-[76%] rounded-xl border transition-all duration-150 ${isHovered ? "scale-100 animate-snap-pulse" : "border-dashed border-[#7DF6FF]/22 bg-[#00E5FF]/[0.025] scale-95"}`,
							style: isHovered ? {
								borderColor: `${dragAccent}E6`,
								backgroundColor: `${dragAccent}1C`,
								boxShadow: `0 0 20px ${dragAccent}45, inset 0 0 14px ${dragAccent}22`
							} : void 0,
							children: [!isHovered && /* @__PURE__ */ import_jsx_runtime.jsx("span", { className: "w-1.5 h-1.5 rounded-full bg-[#7DF6FF]/30" }), isHovered && previewItem && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "pointer-events-none flex items-center justify-center w-full h-full opacity-90 animate-ghost-enter",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(TrayIcon, {
									item: previewItem,
									className: "w-[78%] h-[78%] drop-shadow-[0_0_10px_rgba(255,255,255,0.28)]"
								})
							})]
						})
					}, `slot-${x}-${y}`);
				})),
				interactive && effectiveLevel.cells.map((cell) => {
					const k = cellKey(cell.x, cell.y);
					const placedEntry = placed[k];
					const isPlacedByPlayer = Boolean(placedEntry);
					const placedItemDef = placedEntry ? trayById[placedEntry.itemId] : void 0;
					const canRotateMirror = cell.kind === "mirror" && !cell.fixed;
					const canCycleFilter = cell.kind === "filter" && !cell.fixed;
					const isBeingDragged = dragFromKey === k;
					const justDropped = recentDrop?.key === k;
					if (!canRotateMirror && !canCycleFilter && !isPlacedByPlayer) return null;
					const style = {
						left: `${cell.x / size * 100}%`,
						top: `${cell.y / size * 100}%`,
						width: `${100 / size}%`,
						height: `${100 / size}%`
					};
					const handleContext = (e) => {
						if (!isPlacedByPlayer) return;
						e.preventDefault();
						onReturnPlacedItem?.(cell.x, cell.y);
					};
					const handlePointerDown = (e) => {
						if (!isPlacedByPlayer || !placedItemDef || e.button !== 0) return;
						onPlacedPointerDown?.(cell.x, cell.y, placedItemDef, e);
					};
					const dragVisualClass = isBeingDragged ? "opacity-25 scale-90" : justDropped ? "animate-piece-drop" : "";
					if (canRotateMirror) {
						const orientation = mirrors[k] ?? cell.initial;
						return /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							"data-sound": "custom",
							onPointerDown: handlePointerDown,
							onContextMenu: handleContext,
							"aria-label": `Mirror at column ${cell.x + 1}, row ${cell.y + 1}, angled ${orientation === "/" ? "slash" : "backslash"}.${isPlacedByPlayer ? " Drag to move or right-click to return." : ""}`,
							"data-testid": `mirror-${cell.x}-${cell.y}`,
							"data-orientation": orientation,
							"data-placed": isPlacedByPlayer ? "true" : "false",
							onClick: (e) => {
								if (shouldSuppressClickRef?.current) {
									shouldSuppressClickRef.current = false;
									return;
								}
								if (isPlacedByPlayer && e.shiftKey) onReturnPlacedItem?.(cell.x, cell.y);
								else onToggleMirror?.(cell.x, cell.y);
							},
							style,
							className: `group absolute rounded-full bg-transparent hover:bg-[#00E5FF]/[0.05] active:bg-[#00E5FF]/[0.12] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#00E5FF]/80 focus-visible:-outline-offset-2 ${isPlacedByPlayer ? "touch-none" : ""} ${dragVisualClass}`,
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { className: "pointer-events-none absolute inset-2 rounded-full border border-transparent group-hover:border-[#00E5FF]/32 transition-colors" }), isBeingDragged && /* @__PURE__ */ import_jsx_runtime.jsx("span", { className: "pointer-events-none absolute inset-2.5 rounded-full border border-dashed border-[#7DF6FF]/65 bg-[#05080E]/55" })]
						}, `hit-${k}${justDropped ? `-${recentDrop.tick}` : ""}`);
					}
					if (canCycleFilter) {
						const activeCol = filters[k] ?? cell.initialColor;
						return /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							"data-sound": "custom",
							onPointerDown: handlePointerDown,
							onContextMenu: handleContext,
							"aria-label": `${BEAM_PALETTES[activeCol].name} color filter at column ${cell.x + 1}, row ${cell.y + 1}. Tap to cycle color.${isPlacedByPlayer ? " Drag to move or right-click to return." : ""}`,
							"data-testid": `filter-${cell.x}-${cell.y}`,
							"data-color": activeCol,
							"data-placed": isPlacedByPlayer ? "true" : "false",
							onClick: (e) => {
								if (shouldSuppressClickRef?.current) {
									shouldSuppressClickRef.current = false;
									return;
								}
								if (isPlacedByPlayer && e.shiftKey) onReturnPlacedItem?.(cell.x, cell.y);
								else onCycleFilter?.(cell.x, cell.y);
							},
							style,
							className: `group absolute rounded-full bg-transparent hover:bg-white/[0.05] active:bg-white/[0.1] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-white/75 focus-visible:-outline-offset-2 ${isPlacedByPlayer ? "touch-none" : ""} ${dragVisualClass}`,
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { className: "pointer-events-none absolute inset-2 rounded-full border border-transparent group-hover:border-white/28 transition-colors" }), isBeingDragged && /* @__PURE__ */ import_jsx_runtime.jsx("span", { className: "pointer-events-none absolute inset-2.5 rounded-full border border-dashed border-white/55 bg-[#05080E]/55" })]
						}, `hit-${k}${justDropped ? `-${recentDrop.tick}` : ""}`);
					}
					return /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						"data-sound": "custom",
						onPointerDown: handlePointerDown,
						onContextMenu: handleContext,
						onClick: (e) => {
							if (shouldSuppressClickRef?.current) {
								shouldSuppressClickRef.current = false;
								return;
							}
							if (e.shiftKey) onReturnPlacedItem?.(cell.x, cell.y);
						},
						"aria-label": `Placed ${cell.kind} at column ${cell.x + 1}, row ${cell.y + 1}. Drag to move or right-click to return.`,
						"data-testid": `placed-${cell.x}-${cell.y}`,
						style,
						className: `group absolute rounded-full bg-transparent hover:bg-[#00E5FF]/[0.05] transition-all cursor-grab active:cursor-grabbing touch-none ${dragVisualClass}`,
						children: isBeingDragged && /* @__PURE__ */ import_jsx_runtime.jsx("span", { className: "pointer-events-none absolute inset-2.5 rounded-full border border-dashed border-[#7DF6FF]/65 bg-[#05080E]/55" })
					}, `hit-${k}${justDropped ? `-${recentDrop.tick}` : ""}`);
				})
			]
		})
	});
}
// src/components/StarRating.tsx
function StarIcon({ filled, size = 16, className = "", accent = "amber" }) {
	return /* @__PURE__ */ import_jsx_runtime.jsx("svg", {
		width: size,
		height: size,
		viewBox: "0 0 24 24",
		fill: filled ? accent === "amber" ? "#FFBA3B" : "#F4F7FB" : "rgba(20, 26, 38, 0.7)",
		stroke: filled ? accent === "amber" ? "#FFE299" : "#FFFFFF" : "#38445C",
		strokeWidth: filled ? 1.1 : 1.5,
		strokeLinejoin: "round",
		"aria-hidden": "true",
		className,
		style: filled && accent === "amber" ? { filter: "drop-shadow(0 0 6px rgba(255, 174, 43, 0.55))" } : void 0,
		children: /* @__PURE__ */ import_jsx_runtime.jsx("path", { d: "M12 2.6l2.82 5.72 6.31.92-4.56 4.45 1.08 6.28L12 17l-5.65 2.97 1.08-6.28L2.87 9.24l6.31-.92L12 2.6z" })
	});
}
function StarRow({ count, size = 16, gap = "gap-1", animated = false, accent = "amber" }) {
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: `inline-flex items-center ${gap}`,
		"aria-label": `${count} of 3 stars`,
		children: [
			1,
			2,
			3
		].map((idx) => /* @__PURE__ */ import_jsx_runtime.jsx(StarIcon, {
			filled: idx <= count,
			size,
			accent,
			className: animated ? "animate-star-pop" : ""
		}, idx))
	});
}
// src/components/GameHud.tsx
function GameHud({ level, mirrors, filters, placed, selectedTrayItemId, moves, canUndo, simulation, simTime, isFiring, soundEnabled, musicEnabled, nearMiss, hintTarget, hintSuggested, victoryBurst, liveEditTick, onToggleMirror, onCycleFilter, onSelectTrayItem, onPlaceItem, onMovePlacedItem, onReturnPlacedItem, onReturnItemById, onReturnAllPlaced, onPlayStop, onUndo, onReset, onOpenLevels, onOpenTutorial, onRequestHint, onToggleSound, onToggleMusic }) {
	const projectedStars = calculateStars(moves, level.parMoves);
	const totalTargets = level.cells.filter((c) => c.kind === "target").length;
	const litTargets = simulation ? Object.values(simulation.targetHitTimes).filter((t) => simTime >= t).length : 0;
	const hasTray = Boolean(level.tray && level.tray.length > 0);
	const placedItemIds = new Set(Object.values(placed).map((p) => p.itemId));
	const boardBedRef = import_react.useRef(null);
	const trayRef = import_react.useRef(null);
	const pendingDragRef = import_react.useRef(null);
	const holdTimerRef = import_react.useRef(null);
	const shouldSuppressClickRef = import_react.useRef(false);
	const dropTickRef = import_react.useRef(0);
	const latestRef = import_react.useRef({
		level,
		placed,
		onPlaceItem,
		onMovePlacedItem,
		onReturnPlacedItem,
		onSelectTrayItem
	});
	latestRef.current = {
		level,
		placed,
		onPlaceItem,
		onMovePlacedItem,
		onReturnPlacedItem,
		onSelectTrayItem
	};
	const [activeDrag, setActiveDrag] = import_react.useState(null);
	const [recentDrop, setRecentDrop] = import_react.useState(null);
	const triggerDropFeedback = import_react.useCallback((x, y, color) => {
		dropTickRef.current += 1;
		setRecentDrop({
			key: cellKey(x, y),
			tick: dropTickRef.current,
			color
		});
	}, []);
	import_react.useEffect(() => {
		if (holdTimerRef.current !== null) {
			window.clearTimeout(holdTimerRef.current);
			holdTimerRef.current = null;
		}
		pendingDragRef.current = null;
		setActiveDrag(null);
		setRecentDrop(null);
		shouldSuppressClickRef.current = false;
	}, [level.id]);
	const hitTest = import_react.useCallback((clientX, clientY) => {
		const trayEl = trayRef.current;
		let overTray = false;
		if (trayEl) {
			const tr = trayEl.getBoundingClientRect();
			if (clientX >= tr.left - 36 && clientX <= tr.right + 36 && clientY >= tr.top - 14 && clientY <= tr.bottom + 24) overTray = true;
		}
		const bedEl = boardBedRef.current;
		let hoverCell = null;
		if (bedEl && !overTray) {
			const br = bedEl.getBoundingClientRect();
			if (clientX >= br.left && clientX <= br.right && clientY >= br.top && clientY <= br.bottom) {
				const size = latestRef.current.level.size;
				hoverCell = {
					x: Math.min(size - 1, Math.max(0, Math.floor((clientX - br.left) / br.width * size))),
					y: Math.min(size - 1, Math.max(0, Math.floor((clientY - br.top) / br.height * size)))
				};
			}
		}
		return {
			hoverCell,
			overTray
		};
	}, []);
	const clearHoldTimer = import_react.useCallback(() => {
		if (holdTimerRef.current !== null) {
			window.clearTimeout(holdTimerRef.current);
			holdTimerRef.current = null;
		}
	}, []);
	import_react.useEffect(() => {
		const onMove = (e) => {
			const pd = pendingDragRef.current;
			if (!pd || e.pointerId !== pd.pointerId) return;
			const dx = e.clientX - pd.startX;
			const dy = e.clientY - pd.startY;
			const dist = Math.hypot(dx, dy);
			if (!pd.active) {
				if (dist < 5) return;
				clearHoldTimer();
				pd.active = true;
				shouldSuppressClickRef.current = true;
				if (pd.source === "tray") latestRef.current.onSelectTrayItem(pd.item.id);
			}
			e.preventDefault();
			const { hoverCell, overTray } = hitTest(e.clientX, e.clientY);
			setActiveDrag({
				source: pd.source,
				item: pd.item,
				fromCell: pd.fromCell,
				pointerX: e.clientX,
				pointerY: e.clientY,
				hoverCell,
				overTray
			});
		};
		const finishDrag = (e, cancelled) => {
			const pd = pendingDragRef.current;
			if (!pd || e.pointerId !== pd.pointerId) return;
			clearHoldTimer();
			pendingDragRef.current = null;
			if (!pd.active) {
				setActiveDrag(null);
				return;
			}
			shouldSuppressClickRef.current = true;
			window.setTimeout(() => {
				shouldSuppressClickRef.current = false;
			}, 60);
			if (!cancelled) {
				const { hoverCell, overTray } = hitTest(e.clientX, e.clientY);
				const { level: curLevel, placed: curPlaced } = latestRef.current;
				const accent = getDragAccentColor(pd.item);
				if (pd.source === "tray") {
					if (hoverCell && isPlaceableCell(curLevel, curPlaced, hoverCell.x, hoverCell.y)) {
						latestRef.current.onPlaceItem(pd.item.id, hoverCell.x, hoverCell.y);
						triggerDropFeedback(hoverCell.x, hoverCell.y, accent);
					}
				} else if (pd.fromCell) {
					if (overTray) latestRef.current.onReturnPlacedItem(pd.fromCell.x, pd.fromCell.y);
					else if (hoverCell && (hoverCell.x !== pd.fromCell.x || hoverCell.y !== pd.fromCell.y) && isPlaceableCell(curLevel, curPlaced, hoverCell.x, hoverCell.y)) {
						latestRef.current.onMovePlacedItem(pd.fromCell.x, pd.fromCell.y, hoverCell.x, hoverCell.y);
						triggerDropFeedback(hoverCell.x, hoverCell.y, accent);
					}
				}
			}
			setActiveDrag(null);
		};
		const onUp = (e) => finishDrag(e, false);
		const onCancel = (e) => finishDrag(e, true);
		window.addEventListener("pointermove", onMove, { passive: false });
		window.addEventListener("pointerup", onUp);
		window.addEventListener("pointercancel", onCancel);
		return () => {
			window.removeEventListener("pointermove", onMove);
			window.removeEventListener("pointerup", onUp);
			window.removeEventListener("pointercancel", onCancel);
		};
	}, [
		clearHoldTimer,
		hitTest,
		triggerDropFeedback
	]);
	const handleTrayItemPointerDown = import_react.useCallback((item, e) => {
		shouldSuppressClickRef.current = false;
		clearHoldTimer();
		pendingDragRef.current = {
			source: "tray",
			item,
			startX: e.clientX,
			startY: e.clientY,
			pointerId: e.pointerId,
			active: false
		};
		const px = e.clientX;
		const py = e.clientY;
		holdTimerRef.current = window.setTimeout(() => {
			const pd = pendingDragRef.current;
			if (pd && !pd.active && pd.source === "tray" && pd.item.id === item.id) {
				pd.active = true;
				shouldSuppressClickRef.current = true;
				latestRef.current.onSelectTrayItem(item.id);
				const { hoverCell, overTray } = hitTest(px, py);
				setActiveDrag({
					source: "tray",
					item,
					pointerX: px,
					pointerY: py,
					hoverCell,
					overTray
				});
			}
		}, 170);
	}, [clearHoldTimer, hitTest]);
	const handlePlacedPointerDown = import_react.useCallback((x, y, item, e) => {
		shouldSuppressClickRef.current = false;
		clearHoldTimer();
		pendingDragRef.current = {
			source: "board",
			item,
			fromCell: {
				x,
				y
			},
			startX: e.clientX,
			startY: e.clientY,
			pointerId: e.pointerId,
			active: false
		};
		if (item.kind !== "mirror" && item.kind !== "filter") {
			const px = e.clientX;
			const py = e.clientY;
			holdTimerRef.current = window.setTimeout(() => {
				const pd = pendingDragRef.current;
				if (pd && !pd.active && pd.source === "board" && pd.item.id === item.id) {
					pd.active = true;
					shouldSuppressClickRef.current = true;
					const { hoverCell, overTray } = hitTest(px, py);
					setActiveDrag({
						source: "board",
						item,
						fromCell: {
							x,
							y
						},
						pointerX: px,
						pointerY: py,
						hoverCell,
						overTray
					});
				}
			}, 160);
		}
	}, [clearHoldTimer, hitTest]);
	const handleTapPlaceItem = import_react.useCallback((itemId, x, y) => {
		const def = level.tray?.find((i) => i.id === itemId);
		onPlaceItem(itemId, x, y);
		if (def) triggerDropFeedback(x, y, getDragAccentColor(def));
	}, [
		level.tray,
		onPlaceItem,
		triggerDropFeedback
	]);
	const hintMessage = hintTarget?.kind === "place" ? "Place item at the glowing spot" : hintTarget?.kind === "filter" ? "Tap the glowing color filter" : hintTarget?.kind === "mirror" ? "Check the glowing mirror" : null;
	const isSnapValid = Boolean(activeDrag && !activeDrag.overTray && activeDrag.hoverCell && isPlaceableCell(level, placed, activeDrag.hoverCell.x, activeDrag.hoverCell.y));
	const dragAccent = activeDrag ? getDragAccentColor(activeDrag.item) : "#00E5FF";
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "relative h-[100dvh] w-full flex flex-col optical-room overflow-hidden",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "pointer-events-none fixed inset-0 optical-grid-bg",
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("header", {
				className: "relative z-10 shrink-0 pt-[env(safe-area-inset-top)] border-b border-white/[0.07] bg-[#0B0F17]/78",
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "h-13 sm:h-14 px-2 sm:px-6 flex items-center justify-between gap-1",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "flex items-center",
							children: /* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								onClick: onOpenLevels,
								"aria-label": "Back to levels",
								className: "min-w-[38px] min-h-[38px] sm:min-w-[40px] sm:min-h-[40px] flex items-center justify-center rounded-xl text-[#C8D3E6] hover:bg-white/[0.07] hover:text-white active:scale-92 transition-all cursor-pointer",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(ChevronLeft, {
									className: "w-5 h-5",
									strokeWidth: 2
								})
							})
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-col sm:flex-row items-center gap-0.5 sm:gap-3 min-w-0",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-center gap-1.5 sm:gap-3",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
										className: "text-[13px] sm:text-[15px] font-semibold text-[#F4F7FB] tabular-nums whitespace-nowrap",
										"data-testid": "hud-level",
										children: ["Level ", String(level.id).padStart(2, "0")]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										"aria-hidden": "true",
										className: "text-[#3A4861]",
										children: "·"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
										className: "text-[12px] sm:text-[13px] text-[#98A6BD] tabular-nums whitespace-nowrap",
										"data-testid": "hud-moves",
										children: [
											moves,
											" / ",
											level.parMoves,
											" moves"
										]
									})
								]
							}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "flex items-center",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(StarRow, {
									count: projectedStars,
									size: 11,
									gap: "gap-0.5"
								})
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center gap-0.5",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									"data-sound": "custom",
									"data-testid": "btn-hint",
									onClick: onRequestHint,
									"aria-label": "Show a subtle hint",
									title: "Subtle hint (H)",
									className: `min-w-[34px] min-h-[34px] sm:min-w-[38px] sm:min-h-[38px] flex items-center justify-center rounded-xl active:scale-92 transition-all cursor-pointer ${hintTarget ? "text-[#7DF6FF] bg-[#00E5FF]/12 shadow-[0_0_12px_rgba(0,229,255,0.25)]" : hintSuggested ? "text-[#FFD166] hover:bg-[#FFD166]/10" : "text-[#8D9CB5] hover:bg-white/[0.07] hover:text-white"}`,
									children: /* @__PURE__ */ import_jsx_runtime.jsx(Lightbulb, {
										className: "w-[16px] h-[16px] sm:w-[17px] sm:h-[17px]",
										strokeWidth: 1.85
									})
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									onClick: onOpenTutorial,
									"aria-label": "How to play",
									className: "flex min-w-[34px] min-h-[34px] sm:min-w-[38px] sm:min-h-[38px] items-center justify-center rounded-xl text-[#8D9CB5] hover:bg-white/[0.07] hover:text-white active:scale-92 transition-all cursor-pointer",
									children: /* @__PURE__ */ import_jsx_runtime.jsx(CircleQuestionMark, {
										className: "w-[16px] h-[16px] sm:w-[17px] sm:h-[17px]",
										strokeWidth: 1.85
									})
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									onClick: onToggleMusic,
									"aria-label": musicEnabled ? "Mute background music" : "Unmute background music",
									className: `min-w-[34px] min-h-[34px] sm:min-w-[38px] sm:min-h-[38px] flex items-center justify-center rounded-xl active:scale-92 transition-all cursor-pointer ${musicEnabled ? "text-[#8D9CB5] hover:bg-white/[0.07] hover:text-white" : "text-[#4F5E78] hover:bg-white/[0.07] hover:text-[#98A6BD]"}`,
									children: /* @__PURE__ */ import_jsx_runtime.jsx(Music, {
										className: "w-[16px] h-[16px] sm:w-[17px] sm:h-[17px]",
										strokeWidth: 1.85
									})
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									"data-sound": "custom",
									onClick: onToggleSound,
									"aria-label": soundEnabled ? "Mute sound" : "Unmute sound",
									className: "min-w-[34px] min-h-[34px] sm:min-w-[38px] sm:min-h-[38px] flex items-center justify-center rounded-xl text-[#8D9CB5] hover:bg-white/[0.07] hover:text-white active:scale-92 transition-all cursor-pointer",
									children: soundEnabled ? /* @__PURE__ */ import_jsx_runtime.jsx(Volume2, {
										className: "w-[16px] h-[16px] sm:w-[17px] sm:h-[17px]",
										strokeWidth: 1.85
									}) : /* @__PURE__ */ import_jsx_runtime.jsx(VolumeX, {
										className: "w-[16px] h-[16px] sm:w-[17px] sm:h-[17px]",
										strokeWidth: 1.85
									})
								})
							]
						})
					]
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("main", {
				className: "relative z-10 flex-1 min-h-0 flex flex-col items-center justify-center px-3 sm:px-4 py-2 sm:py-4 gap-2.5 sm:gap-3.5",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: `w-full flex flex-col items-center gap-2 sm:gap-2.5 animate-board-enter ${hasTray ? "max-w-[min(94vw,490px,calc(100dvh-238px))]" : "max-w-[min(94vw,530px,calc(100dvh-168px))]"}`,
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "h-5 w-full flex items-center justify-between px-1 text-[13px] tracking-tight",
						children: [victoryBurst ? /* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "text-[#7BF3FF] font-medium animate-fade-in",
							children: "Target locked"
						}) : nearMiss ? /* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: `font-medium animate-fade-in ${nearMiss.kind === "uncharged-absorber" || nearMiss.kind === "overcharge-partial" ? "text-[#FFCA6B]" : nearMiss.kind === "combiner-partial" ? "text-[#D699FF]" : nearMiss.kind === "unplaced-items" ? "text-[#7DF6FF]" : "text-[#FF8A9C]"}`,
							children: nearMiss.message
						}) : hintMessage ? /* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "text-[#7DF6FF] font-medium animate-fade-in",
							children: hintMessage
						}) : activeDrag?.source === "board" ? /* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "text-[#7DF6FF] font-medium animate-fade-in",
							children: activeDrag.overTray ? "Release to return" : "Move to an empty square"
						}) : activeDrag?.source === "tray" ? /* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "text-[#7DF6FF] font-medium animate-fade-in",
							children: "Release on an empty square"
						}) : /* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "text-[#7888A3]",
							children: level.chapterTitle
						}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "flex items-center gap-1.5",
							"aria-label": `${litTargets} of ${totalTargets} targets activated`,
							children: Array.from({ length: totalTargets }, (_, idx) => {
								return /* @__PURE__ */ import_jsx_runtime.jsx("span", { className: `w-2.5 h-2.5 rotate-45 border transition-all duration-200 ${idx < litTargets ? "bg-[#00E5FF] border-white shadow-[0_0_8px_rgba(0,229,255,0.8)] animate-pip-pop" : "bg-transparent border-[#4B5C7A]"}` }, idx);
							})
						})]
					}), /* @__PURE__ */ import_jsx_runtime.jsx(BoardView, {
						level,
						mirrors,
						filters,
						placed,
						selectedTrayItemId,
						simulation,
						simTime,
						interactive: true,
						nearMiss,
						hintTarget,
						victoryBurst,
						liveEditTick,
						bedRef: boardBedRef,
						activeDrag,
						recentDrop,
						shouldSuppressClickRef,
						onToggleMirror,
						onCycleFilter,
						onPlaceItem: handleTapPlaceItem,
						onReturnPlacedItem,
						onPlacedPointerDown: handlePlacedPointerDown
					})]
				}, level.id), hasTray && /* @__PURE__ */ import_jsx_runtime.jsx(OpticalTray, {
					items: level.tray,
					placedItemIds,
					selectedItemId: selectedTrayItemId,
					hintItemId: hintTarget?.kind === "place" ? hintTarget.itemId ?? null : null,
					trayRef,
					draggingItemId: activeDrag?.item.id ?? null,
					draggingFromBoard: activeDrag?.source === "board",
					isReturnTarget: Boolean(activeDrag?.source === "board" && activeDrag.overTray),
					shouldSuppressClickRef,
					onSelectItem: onSelectTrayItem,
					onReturnItemById,
					onReturnAll: onReturnAllPlaced,
					onItemPointerDown: handleTrayItemPointerDown
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("footer", {
				className: "relative z-10 shrink-0 px-3 sm:px-4 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-white/[0.07] bg-[#0B0F17]/82 flex items-center justify-center",
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "w-full max-w-[430px] grid grid-cols-[1fr_1.45fr_1fr] gap-2.5 sm:gap-3 items-center",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							"data-sound": "custom",
							disabled: !canUndo,
							onClick: onUndo,
							"aria-label": "Undo last move",
							className: "h-12 rounded-xl btn-optical-secondary text-[14px] font-medium flex items-center justify-center gap-2 active:scale-[0.96] transition-all disabled:opacity-35 disabled:pointer-events-none cursor-pointer",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Undo2, {
								className: "w-4 h-4",
								strokeWidth: 2
							}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Undo" })]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							"data-sound": "custom",
							onClick: onPlayStop,
							"data-testid": "btn-fire-laser",
							"aria-label": isFiring ? "Stop laser" : "Play laser",
							className: `h-12 rounded-xl font-semibold text-[15px] flex items-center justify-center gap-2 active:scale-[0.96] transition-all cursor-pointer ${isFiring ? "bg-[#1D283A] border border-[#00E5FF]/50 text-[#E6FAFF] shadow-[0_0_18px_rgba(0,229,255,0.2)] hover:bg-[#233147]" : "btn-optical-primary"}`,
							children: isFiring ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(Square, {
								className: "w-3.5 h-3.5 fill-current",
								strokeWidth: 2
							}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Stop" })] }) : /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(Play, {
								className: "w-4 h-4 fill-current",
								strokeWidth: 2
							}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Play" })] })
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							"data-sound": "custom",
							onClick: onReset,
							"aria-label": "Reset level",
							className: "h-12 rounded-xl btn-optical-secondary text-[14px] font-medium flex items-center justify-center gap-2 active:scale-[0.96] transition-all cursor-pointer",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(RotateCcw, {
								className: "w-4 h-4",
								strokeWidth: 2
							}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Reset" })]
						})
					]
				})
			}),
			activeDrag && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				"aria-hidden": "true",
				"data-testid": "drag-ghost",
				className: "pointer-events-none fixed top-0 left-0 z-50",
				style: { transform: `translate3d(${activeDrag.pointerX}px, ${activeDrag.pointerY}px, 0) translate(-50%, -50%)` },
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: `relative flex items-center justify-center rounded-2xl border transition-transform duration-120 animate-ghost-enter ${isSnapValid ? "w-14 h-14 scale-90 opacity-65" : activeDrag.overTray && activeDrag.source === "board" ? "w-14 h-14 scale-95 opacity-85" : "w-16 h-16 scale-105 opacity-100"}`,
					style: {
						background: "radial-gradient(circle, rgba(20, 29, 46, 0.92) 0%, rgba(10, 15, 24, 0.86) 100%)",
						borderColor: `${dragAccent}B5`,
						boxShadow: `0 18px 40px rgba(0, 0, 0, 0.65), 0 0 28px ${dragAccent}4A, inset 0 1px 0 rgba(255, 255, 255, 0.16)`
					},
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "pointer-events-none absolute -inset-3 rounded-full opacity-55",
						style: { background: `radial-gradient(circle, ${dragAccent}36 0%, transparent 68%)` }
					}), /* @__PURE__ */ import_jsx_runtime.jsx(TrayIcon, {
						item: activeDrag.item,
						className: "relative w-10 h-10 drop-shadow-[0_0_12px_rgba(255,255,255,0.28)]"
					})]
				})
			})
		]
	});
}
// src/components/LaunchSplash.tsx
function LaunchSplash({ skip = false, onDone }) {
	const [fadingOut, setFadingOut] = import_react.useState(false);
	import_react.useEffect(() => {
		const prefersReduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
		if (skip || prefersReduced) {
			onDone();
			return;
		}
		const fadeTimer = window.setTimeout(() => setFadingOut(true), 520);
		const doneTimer = window.setTimeout(() => onDone(), 820);
		return () => {
			window.clearTimeout(fadeTimer);
			window.clearTimeout(doneTimer);
		};
	}, [onDone, skip]);
	if (skip) return null;
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		"aria-hidden": "true",
		className: `fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#080A0F] optical-room transition-opacity duration-300 ${fadingOut ? "opacity-0 pointer-events-none" : "opacity-100"}`,
		children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", { className: "pointer-events-none absolute inset-0 optical-grid-bg opacity-65" }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "relative flex flex-col items-center animate-modal-enter",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "relative w-24 h-24 sm:w-28 sm:h-28 rounded-[26%] overflow-hidden shadow-[0_18px_46px_rgba(0,0,0,0.7),0_0_38px_rgba(0,229,255,0.16)]",
					children: /* @__PURE__ */ import_jsx_runtime.jsx("img", {
						src: "/assets/aistudio/file_00000000ba5c921199b7a6cb83eb9f6e_1ba209a0.png",
						alt: "",
						className: "w-full h-full object-cover scale-[1.20] select-none pointer-events-none",
						draggable: false
					})
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
					className: "mt-5 text-[28px] font-bold tracking-[-0.03em] text-[#F4F7FB] leading-none",
					children: "Raypath"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("span", {
					className: "mt-1.5 text-[11px] font-medium tracking-[0.18em] uppercase text-[#7E90AE] leading-none",
					children: "Laser Puzzle Game"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "mt-6 w-28 h-[2px] rounded-full bg-white/[0.08] overflow-hidden",
					children: /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "h-full rounded-full animate-splash-beam",
						style: {
							background: "linear-gradient(90deg, #0088FF 0%, #00E5FF 65%, #FFFFFF 100%)",
							boxShadow: "0 0 10px rgba(0, 229, 255, 0.8)"
						}
					})
				})
			]
		})]
	});
}
// src/game/levels.ts
var E = (x, y, dir, color) => color ? {
	x,
	y,
	kind: "emitter",
	dir,
	color
} : {
	x,
	y,
	kind: "emitter",
	dir
};
var M = (x, y, initial) => ({
	x,
	y,
	kind: "mirror",
	initial
});
var F = (x, y, initial) => ({
	x,
	y,
	kind: "mirror",
	initial,
	fixed: true
});
var T = (x, y, requiredColor) => requiredColor ? {
	x,
	y,
	kind: "target",
	requiredColor
} : {
	x,
	y,
	kind: "target"
};
var O = (x, y) => ({
	x,
	y,
	kind: "obstacle"
});
var A = (x, y, emitDirs, requiredHits) => requiredHits && requiredHits > 1 ? {
	x,
	y,
	kind: "absorber",
	emitDirs,
	requiredHits
} : {
	x,
	y,
	kind: "absorber",
	emitDirs
};
var FL = (x, y, initialColor, fixed) => fixed ? {
	x,
	y,
	kind: "filter",
	initialColor,
	fixed: true
} : {
	x,
	y,
	kind: "filter",
	initialColor
};
var C = (x, y, emitDirs, requiredHits) => requiredHits && requiredHits > 2 ? {
	x,
	y,
	kind: "combiner",
	emitDirs,
	requiredHits
} : {
	x,
	y,
	kind: "combiner",
	emitDirs
};
var P = (x, y, pairId) => ({
	x,
	y,
	kind: "portal",
	pairId
});
var ROT_DIR = {
	N: "E",
	E: "S",
	S: "W",
	W: "N"
};
var FLIP_X_DIR = {
	N: "N",
	S: "S",
	E: "W",
	W: "E"
};
function transformCoord(x, y, size, rot, flipX) {
	let tx = x;
	let ty = y;
	if (flipX) tx = size - 1 - tx;
	for (let r = 0; r < (rot % 4 + 4) % 4; r++) {
		const nx = size - 1 - ty;
		const ny = tx;
		tx = nx;
		ty = ny;
	}
	return {
		x: tx,
		y: ty
	};
}
function transformDir(dir, rot, flipX) {
	let d = flipX ? FLIP_X_DIR[dir] : dir;
	for (let r = 0; r < (rot % 4 + 4) % 4; r++) d = ROT_DIR[d];
	return d;
}
function transformMirror(o, rot, flipX) {
	if (((flipX ? 1 : 0) + (rot % 2 === 1 ? 1 : 0)) % 2 === 1) return o === "/" ? "\\" : "/";
	return o;
}
function transformCells(cells, size, rot, flipX) {
	return cells.map((cell) => {
		const p = transformCoord(cell.x, cell.y, size, rot, flipX);
		if (cell.kind === "emitter") return {
			...cell,
			x: p.x,
			y: p.y,
			dir: transformDir(cell.dir, rot, flipX)
		};
		if (cell.kind === "mirror") return {
			...cell,
			x: p.x,
			y: p.y,
			initial: transformMirror(cell.initial, rot, flipX)
		};
		if (cell.kind === "absorber") return {
			...cell,
			x: p.x,
			y: p.y,
			emitDirs: cell.emitDirs.map((d) => transformDir(d, rot, flipX))
		};
		if (cell.kind === "combiner") return {
			...cell,
			x: p.x,
			y: p.y,
			emitDirs: cell.emitDirs.map((d) => transformDir(d, rot, flipX))
		};
		return {
			...cell,
			x: p.x,
			y: p.y
		};
	});
}
function transformSolutionKeys(keys, size, rot, flipX) {
	return keys.map((k) => {
		const [x, y] = k.split(",").map(Number);
		const p = transformCoord(x, y, size, rot, flipX);
		return `${p.x},${p.y}`;
	});
}
function transformSolutionFilters(filters, size, rot, flipX) {
	if (!filters) return void 0;
	const out = {};
	for (const [k, c] of Object.entries(filters)) {
		const [x, y] = k.split(",").map(Number);
		const p = transformCoord(x, y, size, rot, flipX);
		out[`${p.x},${p.y}`] = c;
	}
	return out;
}
function flipOrientation(o) {
	return o === "/" ? "\\" : "/";
}
var COLOR_CYCLE = [
	"red",
	"blue",
	"yellow"
];
function filterTaps(from, to) {
	return (COLOR_CYCLE.indexOf(to) - COLOR_CYCLE.indexOf(from) + 3) % 3;
}
function makeSpec(chapter, chapterTitle, size, cells, solution, options) {
	const rot = options?.rot ?? 0;
	const flipX = options?.flipX ?? false;
	let finalCells = transformCells(cells, size, rot, flipX);
	const finalSol = transformSolutionKeys(solution, size, rot, flipX);
	const finalFilters = transformSolutionFilters(options?.solutionFilters, size, rot, flipX);
	const finalTrayKeys = options?.trayKeys ? transformSolutionKeys(options.trayKeys, size, rot, flipX) : void 0;
	if (options?.extra) finalCells = [...finalCells, ...options.extra];
	return {
		chapter,
		chapterTitle,
		size,
		cells: finalCells,
		solution: finalSol,
		solutionFilters: finalFilters,
		trayCount: options?.trayCount ?? 1,
		trayKeys: finalTrayKeys,
		parOverride: options?.parOverride,
		tutorialId: options?.tutorialId
	};
}
/**
* Converts a RawSpec into a playable LevelDef, lifting selected optical pieces
* into the interactive player tray with exact verified `solutionPlacements`.
*/
function finalizeLevel(spec, id) {
	const solSet = new Set(spec.solution);
	const trayKeys = /* @__PURE__ */ new Set();
	if (spec.trayKeys && spec.trayKeys.length > 0) for (const k of spec.trayKeys) trayKeys.add(k);
	else if (spec.trayCount > 0) {
		const candidates = spec.cells.filter((c) => {
			if (c.kind === "mirror" && !c.fixed) return true;
			if (c.kind === "filter" && !c.fixed) return true;
			if (c.kind === "absorber") return true;
			if (c.kind === "combiner") return true;
			if (c.kind === "portal") return true;
			return false;
		});
		const priority = (c) => {
			if (c.kind === "combiner") return 0;
			if (c.kind === "absorber") return 1;
			if (c.kind === "portal") return 2;
			if (c.kind === "filter") return 3;
			return 4;
		};
		const ordered = [...candidates].sort((a, b) => priority(a) - priority(b));
		for (let i = 0; i < Math.min(spec.trayCount, ordered.length); i++) trayKeys.add(`${ordered[i].x},${ordered[i].y}`);
	}
	const boardCells = [];
	const tray = [];
	const solutionPlacements = [];
	const boardSolution = [];
	const boardFilters = {};
	let trayIdx = 1;
	for (const c of spec.cells) {
		const k = `${c.x},${c.y}`;
		if (trayKeys.has(k)) {
			const itemId = `t${trayIdx++}`;
			if (c.kind === "mirror" && !c.fixed) {
				const solvedOrient = solSet.has(k) ? flipOrientation(c.initial) : c.initial;
				tray.push({
					id: itemId,
					kind: "mirror",
					initial: c.initial
				});
				solutionPlacements.push({
					itemId,
					x: c.x,
					y: c.y,
					orientation: solvedOrient
				});
			} else if (c.kind === "filter" && !c.fixed) {
				const solvedColor = spec.solutionFilters?.[k] ?? c.initialColor;
				tray.push({
					id: itemId,
					kind: "filter",
					initialColor: c.initialColor
				});
				solutionPlacements.push({
					itemId,
					x: c.x,
					y: c.y,
					filterColor: solvedColor
				});
			} else if (c.kind === "absorber") {
				tray.push({
					id: itemId,
					kind: "absorber",
					emitDirs: c.emitDirs,
					requiredHits: c.requiredHits
				});
				solutionPlacements.push({
					itemId,
					x: c.x,
					y: c.y
				});
			} else if (c.kind === "combiner") {
				tray.push({
					id: itemId,
					kind: "combiner",
					emitDirs: c.emitDirs,
					requiredHits: c.requiredHits
				});
				solutionPlacements.push({
					itemId,
					x: c.x,
					y: c.y
				});
			} else if (c.kind === "portal") {
				tray.push({
					id: itemId,
					kind: "portal",
					pairId: c.pairId
				});
				solutionPlacements.push({
					itemId,
					x: c.x,
					y: c.y
				});
			} else boardCells.push(c);
		} else {
			boardCells.push(c);
			if (solSet.has(k)) boardSolution.push(k);
			if (spec.solutionFilters?.[k]) boardFilters[k] = spec.solutionFilters[k];
		}
	}
	let par = boardSolution.length + solutionPlacements.length;
	for (const sp of solutionPlacements) {
		const def = tray.find((t) => t.id === sp.itemId);
		if (def?.kind === "mirror" && sp.orientation && sp.orientation !== def.initial) par += 1;
		else if (def?.kind === "filter" && sp.filterColor && sp.filterColor !== def.initialColor) par += filterTaps(def.initialColor, sp.filterColor);
	}
	for (const [k, targetColor] of Object.entries(boardFilters)) {
		const fCell = boardCells.find((c) => c.kind === "filter" && `${c.x},${c.y}` === k);
		if (fCell && fCell.kind === "filter" && !fCell.fixed) par += filterTaps(fCell.initialColor, targetColor);
	}
	return {
		id,
		chapter: spec.chapter,
		chapterTitle: spec.chapterTitle,
		size: spec.size,
		parMoves: Math.max(1, spec.parOverride ?? par),
		cells: boardCells,
		tray: tray.length > 0 ? tray : void 0,
		solution: boardSolution.length > 0 ? boardSolution : void 0,
		solutionFilters: Object.keys(boardFilters).length > 0 ? boardFilters : void 0,
		solutionPlacements: solutionPlacements.length > 0 ? solutionPlacements : void 0,
		tutorialId: spec.tutorialId
	};
}
var CHAPTERS = [
	{
		id: "reflection",
		number: "01",
		title: "Reflection",
		range: [1, 10]
	},
	{
		id: "obstacles",
		number: "02",
		title: "Obstacles",
		range: [11, 20]
	},
	{
		id: "absorption",
		number: "03",
		title: "Absorption",
		range: [21, 30]
	},
	{
		id: "filters",
		number: "04",
		title: "Color Filters",
		range: [31, 42]
	},
	{
		id: "portals",
		number: "05",
		title: "Portals",
		range: [43, 54]
	},
	{
		id: "overcharge",
		number: "06",
		title: "Overcharge",
		range: [55, 66]
	},
	{
		id: "mixing",
		number: "07",
		title: "Color Mixing",
		range: [67, 78]
	},
	{
		id: "spectrum",
		number: "08",
		title: "Spectrum",
		range: [79, 88]
	},
	{
		id: "fusion",
		number: "09",
		title: "Twin Fusion",
		range: [89, 95]
	},
	{
		id: "mastery",
		number: "10",
		title: "Mastery",
		range: [96, 100]
	}
];
var LEVELS = [
	makeSpec("reflection", "Reflection", 5, [
		E(0, 2, "E"),
		M(3, 2, "\\"),
		T(3, 0)
	], ["3,2"], {
		trayCount: 0,
		tutorialId: "mirrors"
	}),
	makeSpec("reflection", "Reflection", 5, [
		E(0, 1, "E"),
		M(3, 1, "/"),
		M(3, 3, "\\"),
		T(1, 3)
	], ["3,1", "3,3"], {
		trayKeys: ["3,1"],
		tutorialId: "placement"
	}),
	makeSpec("reflection", "Reflection", 5, [
		E(0, 4, "E"),
		M(2, 4, "\\"),
		M(2, 2, "\\"),
		M(4, 2, "\\"),
		T(4, 0)
	], [
		"2,4",
		"2,2",
		"4,2"
	], { trayCount: 1 }),
	makeSpec("reflection", "Reflection", 5, [
		E(0, 0, "E"),
		M(4, 0, "/"),
		M(4, 2, "\\"),
		M(1, 2, "\\"),
		M(1, 4, "/"),
		T(3, 4)
	], [
		"4,0",
		"4,2",
		"1,2",
		"1,4"
	], { trayCount: 1 }),
	makeSpec("reflection", "Reflection", 5, [
		E(0, 2, "E"),
		T(2, 2),
		M(4, 2, "\\"),
		M(4, 0, "/"),
		T(1, 0)
	], ["4,2", "4,0"], {
		trayCount: 1,
		tutorialId: "circuits"
	}),
	makeSpec("reflection", "Reflection", 5, [
		E(0, 0, "E"),
		M(3, 0, "/"),
		T(3, 2),
		M(3, 4, "\\"),
		T(0, 4)
	], ["3,0", "3,4"], {
		rot: 1,
		trayCount: 1,
		extra: [M(1, 1, "/")]
	}),
	makeSpec("reflection", "Reflection", 6, [
		E(0, 1, "E"),
		M(2, 1, "/"),
		M(2, 4, "/"),
		M(4, 4, "\\"),
		M(4, 1, "\\"),
		T(5, 1)
	], [
		"2,1",
		"2,4",
		"4,4",
		"4,1"
	], { trayCount: 2 }),
	makeSpec("reflection", "Reflection", 6, [
		E(0, 2, "E"),
		F(2, 2, "\\"),
		M(2, 5, "/"),
		T(4, 5),
		M(5, 5, "\\"),
		T(5, 1)
	], ["2,5", "5,5"], {
		trayCount: 1,
		tutorialId: "fixed-mirrors"
	}),
	makeSpec("reflection", "Reflection", 6, [
		E(0, 1, "E"),
		M(4, 1, "/"),
		T(4, 3),
		E(5, 4, "W"),
		M(1, 4, "/"),
		T(1, 2)
	], ["4,1", "1,4"], { trayCount: 1 }),
	makeSpec("reflection", "Reflection", 6, [
		E(0, 0, "E"),
		M(3, 0, "/"),
		T(3, 2),
		M(3, 4, "\\"),
		T(2, 4),
		M(0, 4, "/"),
		T(0, 2)
	], [
		"3,0",
		"3,4",
		"0,4"
	], { trayCount: 2 }),
	makeSpec("obstacles", "Obstacles", 5, [
		E(0, 2, "E"),
		O(2, 2),
		M(1, 2, "\\"),
		M(1, 0, "\\"),
		M(4, 0, "/"),
		T(4, 2)
	], [
		"1,2",
		"1,0",
		"4,0"
	], {
		trayCount: 1,
		tutorialId: "obstacles"
	}),
	makeSpec("obstacles", "Obstacles", 5, [
		E(0, 1, "E"),
		O(3, 1),
		M(2, 1, "/"),
		M(2, 3, "/"),
		O(2, 4),
		T(4, 3)
	], ["2,1", "2,3"], { trayCount: 1 }),
	makeSpec("obstacles", "Obstacles", 5, [
		E(4, 0, "S"),
		O(4, 2),
		M(4, 1, "\\"),
		M(1, 1, "\\"),
		O(1, 0),
		M(1, 4, "/"),
		T(3, 4)
	], [
		"4,1",
		"1,1",
		"1,4"
	], { trayCount: 1 }),
	makeSpec("obstacles", "Obstacles", 6, [
		E(0, 2, "E"),
		O(3, 2),
		M(1, 2, "/"),
		M(1, 5, "/"),
		M(5, 5, "\\"),
		O(5, 3),
		T(5, 4),
		O(4, 2)
	], [
		"1,2",
		"1,5",
		"5,5"
	], { trayCount: 1 }),
	makeSpec("obstacles", "Obstacles", 6, [
		E(0, 0, "E"),
		O(4, 0),
		M(2, 0, "/"),
		M(2, 2, "/"),
		O(0, 2),
		M(5, 2, "/"),
		M(5, 5, "\\"),
		O(3, 5),
		T(4, 5)
	], [
		"2,0",
		"2,2",
		"5,2",
		"5,5"
	], {
		trayCount: 2,
		extra: [O(3, 3)]
	}),
	makeSpec("obstacles", "Obstacles", 6, [
		E(0, 1, "E"),
		O(2, 2),
		M(3, 1, "/"),
		T(3, 3),
		M(3, 5, "\\"),
		O(1, 5),
		T(2, 5)
	], ["3,1", "3,5"], {
		rot: 1,
		trayCount: 1
	}),
	makeSpec("obstacles", "Obstacles", 6, [
		E(0, 4, "E"),
		O(3, 4),
		M(1, 4, "\\"),
		M(1, 1, "\\"),
		O(1, 0),
		M(4, 1, "/"),
		T(4, 3),
		O(4, 4)
	], [
		"1,4",
		"1,1",
		"4,1"
	], { trayCount: 1 }),
	makeSpec("obstacles", "Obstacles", 6, [
		E(0, 2, "E"),
		O(3, 2),
		M(2, 2, "/"),
		M(2, 5, "/"),
		O(4, 4),
		T(5, 5),
		O(0, 4)
	], ["2,2", "2,5"], { trayCount: 1 }),
	makeSpec("obstacles", "Obstacles", 6, [
		E(0, 1, "E"),
		O(2, 1),
		F(1, 1, "\\"),
		M(1, 4, "/"),
		O(3, 3),
		T(4, 4),
		O(0, 3)
	], ["1,4"], { trayCount: 1 }),
	makeSpec("obstacles", "Obstacles", 6, [
		E(0, 1, "E"),
		O(2, 2),
		O(3, 3),
		M(4, 1, "/"),
		T(4, 4),
		E(5, 5, "W"),
		M(1, 5, "/"),
		T(1, 2)
	], ["4,1", "1,5"], { trayCount: 2 }),
	makeSpec("absorption", "Absorption", 5, [
		E(0, 2, "E"),
		M(2, 2, "/"),
		A(2, 4, ["E"]),
		T(4, 4)
	], ["2,2"], {
		trayCount: 1,
		tutorialId: "absorber-charge"
	}),
	makeSpec("absorption", "Absorption", 5, [
		E(0, 1, "E"),
		A(2, 1, ["S"]),
		M(2, 3, "/"),
		T(4, 3)
	], ["2,3"], {
		trayCount: 1,
		tutorialId: "absorber-source"
	}),
	makeSpec("absorption", "Absorption", 5, [
		E(0, 0, "E"),
		M(3, 0, "/"),
		A(3, 2, ["W"]),
		M(1, 2, "\\"),
		T(1, 4)
	], ["3,0", "1,2"], { trayCount: 1 }),
	makeSpec("absorption", "Absorption", 6, [
		E(0, 1, "E"),
		M(2, 1, "/"),
		A(2, 3, ["E"]),
		M(4, 3, "\\"),
		A(4, 1, ["E"]),
		T(5, 1)
	], ["2,1", "4,3"], { trayCount: 1 }),
	makeSpec("absorption", "Absorption", 6, [
		E(0, 2, "E"),
		M(2, 2, "\\"),
		A(2, 0, ["W", "E"]),
		T(0, 0),
		T(5, 0)
	], ["2,2"], { trayCount: 1 }),
	makeSpec("absorption", "Absorption", 6, [
		E(0, 3, "E"),
		A(2, 3, ["N", "S"]),
		M(2, 1, "\\"),
		T(5, 1),
		M(2, 5, "\\"),
		T(0, 5)
	], ["2,1", "2,5"], { trayCount: 1 }),
	makeSpec("absorption", "Absorption", 6, [
		E(0, 0, "E"),
		O(3, 0),
		M(1, 0, "/"),
		A(1, 3, ["E"]),
		O(3, 3),
		M(2, 3, "\\"),
		T(2, 1)
	], ["1,0", "2,3"], { trayCount: 1 }),
	makeSpec("absorption", "Absorption", 6, [
		E(0, 5, "E"),
		M(2, 5, "\\"),
		A(2, 3, ["E"]),
		A(4, 3, ["N"]),
		M(4, 1, "/"),
		T(1, 1)
	], ["2,5", "4,1"], { trayCount: 2 }),
	makeSpec("absorption", "Absorption", 6, [
		E(0, 2, "E"),
		M(3, 2, "/"),
		A(3, 4, ["W", "E"]),
		T(1, 4),
		M(5, 4, "\\"),
		T(5, 1),
		T(5, 0)
	], ["3,2", "5,4"], { trayCount: 1 }),
	makeSpec("absorption", "Absorption", 6, [
		E(0, 1, "E"),
		M(2, 1, "/"),
		A(2, 4, ["E"]),
		M(4, 4, "\\"),
		A(4, 2, ["N", "E"]),
		T(4, 0),
		T(5, 2)
	], ["2,1", "4,4"], { trayCount: 2 }),
	makeSpec("filters", "Color Filters", 5, [
		E(0, 2, "E"),
		FL(2, 2, "yellow"),
		T(4, 2, "red")
	], [], {
		solutionFilters: { "2,2": "red" },
		trayCount: 1,
		tutorialId: "filters"
	}),
	makeSpec("filters", "Color Filters", 5, [
		E(0, 2, "E"),
		FL(2, 2, "red"),
		T(4, 2, "blue")
	], [], {
		solutionFilters: { "2,2": "blue" },
		trayCount: 1
	}),
	makeSpec("filters", "Color Filters", 5, [
		E(0, 1, "E"),
		FL(2, 1, "blue"),
		M(4, 1, "/"),
		T(4, 4, "yellow")
	], ["4,1"], {
		solutionFilters: { "2,1": "yellow" },
		trayCount: 1
	}),
	makeSpec("filters", "Color Filters", 5, [
		E(0, 0, "E"),
		O(3, 0),
		M(1, 0, "/"),
		FL(1, 2, "yellow"),
		M(1, 4, "/"),
		T(4, 4, "red")
	], ["1,0", "1,4"], {
		solutionFilters: { "1,2": "red" },
		trayCount: 1
	}),
	makeSpec("filters", "Color Filters", 6, [
		E(0, 1, "E"),
		FL(2, 1, "yellow"),
		T(5, 1, "red"),
		E(0, 4, "E"),
		FL(2, 4, "red"),
		T(5, 4, "blue")
	], [], {
		solutionFilters: {
			"2,1": "red",
			"2,4": "blue"
		},
		trayCount: 1
	}),
	makeSpec("filters", "Color Filters", 6, [
		E(0, 2, "E"),
		FL(1, 2, "red"),
		A(3, 2, ["S"]),
		M(3, 5, "\\"),
		T(0, 5, "blue")
	], ["3,5"], {
		solutionFilters: { "1,2": "blue" },
		trayCount: 1
	}),
	makeSpec("filters", "Color Filters", 6, [
		E(0, 1, "E"),
		FL(2, 1, "red", true),
		M(4, 1, "/"),
		FL(4, 3, "blue"),
		T(4, 5, "yellow")
	], ["4,1"], {
		solutionFilters: { "4,3": "yellow" },
		trayCount: 1
	}),
	makeSpec("filters", "Color Filters", 6, [
		E(0, 2, "E"),
		FL(1, 2, "blue"),
		T(2, 2, "red"),
		FL(3, 2, "yellow"),
		T(5, 2, "blue")
	], [], {
		solutionFilters: {
			"1,2": "red",
			"3,2": "blue"
		},
		trayCount: 1
	}),
	makeSpec("filters", "Color Filters", 6, [
		E(0, 3, "E"),
		A(2, 3, ["N", "S"]),
		FL(2, 1, "blue"),
		T(2, 0, "red"),
		FL(2, 4, "red"),
		T(2, 5, "yellow")
	], [], {
		solutionFilters: {
			"2,1": "red",
			"2,4": "yellow"
		},
		trayCount: 2
	}),
	makeSpec("filters", "Color Filters", 6, [
		E(0, 0, "E"),
		M(3, 0, "/"),
		FL(3, 2, "blue"),
		M(3, 4, "/"),
		T(5, 4, "yellow"),
		E(0, 5, "E"),
		FL(1, 5, "yellow"),
		T(3, 5, "red")
	], ["3,0", "3,4"], {
		solutionFilters: {
			"3,2": "yellow",
			"1,5": "red"
		},
		trayCount: 1
	}),
	makeSpec("filters", "Color Filters", 6, [
		E(0, 1, "E"),
		FL(1, 1, "yellow"),
		T(2, 1, "red"),
		M(4, 1, "/"),
		FL(4, 3, "red"),
		T(4, 5, "blue")
	], ["4,1"], {
		solutionFilters: {
			"1,1": "red",
			"4,3": "blue"
		},
		trayCount: 2
	}),
	makeSpec("filters", "Color Filters", 6, [
		E(0, 1, "E"),
		FL(1, 1, "blue"),
		T(2, 1, "yellow"),
		FL(3, 1, "yellow"),
		T(4, 1, "red"),
		M(5, 1, "/"),
		FL(5, 3, "red"),
		T(5, 5, "blue")
	], ["5,1"], {
		solutionFilters: {
			"1,1": "yellow",
			"3,1": "red",
			"5,3": "blue"
		},
		trayCount: 2
	}),
	makeSpec("portals", "Portals", 5, [
		E(0, 2, "E"),
		P(1, 2, "A"),
		O(2, 2),
		P(3, 2, "A"),
		T(4, 2)
	], [], {
		trayCount: 1,
		tutorialId: "portals"
	}),
	makeSpec("portals", "Portals", 5, [
		E(0, 1, "E"),
		P(2, 1, "A"),
		O(3, 1),
		P(2, 3, "A"),
		T(4, 3)
	], [], { trayCount: 1 }),
	makeSpec("portals", "Portals", 5, [
		E(0, 0, "E"),
		M(2, 0, "/"),
		P(2, 1, "A"),
		O(2, 2),
		P(4, 2, "A"),
		T(4, 4)
	], ["2,0"], { trayCount: 1 }),
	makeSpec("portals", "Portals", 6, [
		E(0, 1, "E"),
		P(2, 1, "A"),
		O(4, 1),
		P(1, 4, "A"),
		M(3, 4, "\\"),
		T(3, 0)
	], ["3,4"], { trayCount: 1 }),
	makeSpec("portals", "Portals", 6, [
		E(1, 0, "S"),
		P(1, 2, "A"),
		O(1, 3),
		P(4, 1, "A"),
		M(4, 4, "\\"),
		T(1, 4)
	], ["4,4"], { trayCount: 1 }),
	makeSpec("portals", "Portals", 6, [
		E(0, 2, "E"),
		FL(1, 2, "blue"),
		P(2, 2, "A"),
		O(3, 2),
		P(3, 4, "A"),
		T(5, 4, "red")
	], [], {
		solutionFilters: { "1,2": "red" },
		trayCount: 1
	}),
	makeSpec("portals", "Portals", 6, [
		E(0, 0, "E"),
		P(1, 0, "A"),
		P(1, 2, "A"),
		P(3, 2, "B"),
		P(3, 5, "B"),
		T(5, 5)
	], [], { trayCount: 1 }),
	makeSpec("portals", "Portals", 6, [
		E(0, 1, "E"),
		P(2, 1, "A"),
		O(3, 1),
		P(1, 3, "A"),
		A(3, 3, ["S"]),
		M(3, 5, "\\"),
		T(0, 5)
	], ["3,5"], { trayCount: 1 }),
	makeSpec("portals", "Portals", 6, [
		E(0, 2, "E"),
		P(1, 2, "A"),
		O(2, 2),
		O(2, 1),
		O(2, 3),
		P(3, 0, "A"),
		M(5, 0, "/"),
		T(5, 4)
	], ["5,0"], { trayCount: 2 }),
	makeSpec("portals", "Portals", 6, [
		E(0, 1, "E"),
		FL(1, 1, "red"),
		P(2, 1, "A"),
		P(2, 4, "A"),
		T(4, 4, "blue"),
		O(3, 1)
	], [], {
		solutionFilters: { "1,1": "blue" },
		trayCount: 1
	}),
	makeSpec("portals", "Portals", 6, [
		E(0, 0, "E"),
		P(1, 0, "A"),
		P(3, 2, "A"),
		T(5, 2),
		E(0, 5, "E"),
		P(1, 5, "B"),
		P(3, 4, "B"),
		T(5, 4)
	], [], { trayCount: 2 }),
	makeSpec("portals", "Portals", 6, [
		E(0, 0, "E"),
		P(2, 0, "A"),
		P(1, 3, "A"),
		M(3, 3, "\\"),
		P(3, 1, "B"),
		P(4, 4, "B"),
		T(4, 1)
	], ["3,3"], { trayCount: 2 }),
	makeSpec("overcharge", "Overcharge", 5, [
		E(0, 2, "E"),
		E(2, 0, "S"),
		A(2, 2, ["S"], 2),
		M(2, 4, "/"),
		T(4, 4)
	], ["2,4"], {
		trayKeys: ["2,4"],
		tutorialId: "overcharge"
	}),
	makeSpec("overcharge", "Overcharge", 5, [
		E(0, 2, "E"),
		E(2, 0, "S"),
		A(2, 2, ["E"], 2),
		M(4, 2, "\\"),
		T(4, 0)
	], ["4,2"], { trayKeys: ["4,2"] }),
	makeSpec("overcharge", "Overcharge", 6, [
		E(0, 1, "E"),
		M(3, 1, "/"),
		E(5, 4, "W"),
		A(3, 4, ["S"], 2),
		T(3, 5)
	], ["3,1"], { trayCount: 1 }),
	makeSpec("overcharge", "Overcharge", 6, [
		E(0, 3, "E"),
		E(5, 3, "W"),
		A(3, 3, ["N"], 2),
		M(3, 1, "\\"),
		T(5, 1)
	], ["3,1"], { trayCount: 1 }),
	makeSpec("overcharge", "Overcharge", 6, [
		E(0, 2, "E"),
		A(1, 2, ["N", "S"]),
		M(1, 0, "\\"),
		M(4, 0, "/"),
		M(1, 4, "/"),
		M(4, 4, "\\"),
		A(4, 2, ["E"], 2),
		T(5, 2)
	], [
		"1,0",
		"4,0",
		"1,4",
		"4,4"
	], { trayKeys: ["1,0", "4,4"] }),
	makeSpec("overcharge", "Overcharge", 6, [
		E(0, 1, "E"),
		M(1, 1, "/"),
		O(2, 2),
		E(3, 0, "S"),
		M(3, 3, "\\"),
		A(1, 3, ["S"], 2),
		T(1, 5)
	], ["1,1", "3,3"], { trayKeys: ["3,3"] }),
	makeSpec("overcharge", "Overcharge", 6, [
		E(0, 1, "E"),
		P(1, 1, "A"),
		P(1, 3, "A"),
		E(3, 0, "S"),
		A(3, 3, ["E"], 2),
		T(5, 3)
	], [], { trayKeys: ["1,3"] }),
	makeSpec("overcharge", "Overcharge", 6, [
		E(0, 2, "E"),
		E(2, 0, "S"),
		A(2, 2, ["E", "S"], 2),
		M(4, 2, "\\"),
		T(4, 0),
		T(2, 5)
	], ["4,2"], { trayKeys: ["4,2"] }),
	makeSpec("overcharge", "Overcharge", 6, [
		E(0, 2, "E", "red"),
		E(2, 0, "S", "red"),
		A(2, 2, ["E"], 2),
		FL(4, 2, "blue"),
		T(5, 2, "red")
	], [], {
		solutionFilters: { "4,2": "red" },
		trayCount: 1
	}),
	makeSpec("overcharge", "Overcharge", 6, [
		E(0, 1, "E"),
		E(2, 0, "S"),
		A(2, 1, ["E"], 2),
		M(4, 1, "/"),
		A(4, 4, ["W"]),
		T(0, 4)
	], ["4,1"], { trayCount: 2 }),
	makeSpec("overcharge", "Overcharge", 6, [
		E(0, 2, "E"),
		E(5, 2, "W"),
		A(2, 2, ["N", "S"], 2),
		M(2, 0, "\\"),
		T(5, 0),
		M(2, 5, "\\"),
		T(0, 5)
	], ["2,0", "2,5"], { trayCount: 2 }),
	makeSpec("overcharge", "Overcharge", 6, [
		E(0, 2, "E"),
		E(2, 0, "S"),
		A(2, 2, ["E"], 2),
		O(3, 1),
		P(3, 2, "A"),
		P(3, 5, "A"),
		T(5, 5)
	], [], { trayCount: 2 }),
	makeSpec("mixing", "Color Mixing", 5, [
		E(0, 2, "E", "red"),
		E(2, 0, "S", "blue"),
		C(2, 2, ["E"]),
		T(4, 2, "purple")
	], [], {
		trayCount: 1,
		tutorialId: "combiner"
	}),
	makeSpec("mixing", "Color Mixing", 5, [
		E(0, 2, "E", "red"),
		E(2, 0, "S", "yellow"),
		C(2, 2, ["E"]),
		T(4, 2, "orange")
	], [], { trayCount: 1 }),
	makeSpec("mixing", "Color Mixing", 5, [
		E(0, 2, "E", "blue"),
		E(2, 0, "S", "yellow"),
		C(2, 2, ["S"]),
		T(2, 4, "green")
	], [], { trayCount: 1 }),
	makeSpec("mixing", "Color Mixing", 6, [
		E(0, 3, "E"),
		FL(1, 3, "yellow"),
		E(3, 0, "S"),
		FL(3, 1, "red"),
		C(3, 3, ["E"]),
		T(5, 3, "purple")
	], [], {
		solutionFilters: {
			"1,3": "red",
			"3,1": "blue"
		},
		trayCount: 1
	}),
	makeSpec("mixing", "Color Mixing", 6, [
		E(0, 2, "E", "red"),
		E(2, 0, "S", "yellow"),
		C(2, 2, ["E"]),
		M(4, 2, "/"),
		T(4, 5, "orange")
	], ["4,2"], { trayCount: 1 }),
	makeSpec("mixing", "Color Mixing", 6, [
		E(0, 1, "E", "blue"),
		E(3, 5, "N", "yellow"),
		C(3, 1, ["E"]),
		M(5, 1, "/"),
		T(5, 4, "green")
	], ["5,1"], { trayCount: 1 }),
	makeSpec("mixing", "Color Mixing", 6, [
		E(0, 2, "E", "red"),
		E(2, 0, "S", "blue"),
		C(2, 2, ["E"]),
		P(3, 2, "A"),
		O(4, 2),
		P(3, 4, "A"),
		T(5, 4, "purple")
	], [], { trayCount: 2 }),
	makeSpec("mixing", "Color Mixing", 6, [
		E(0, 2, "E", "red"),
		E(2, 0, "S", "yellow"),
		C(2, 2, ["E", "S"]),
		T(5, 2, "orange"),
		T(2, 5, "orange")
	], [], { trayCount: 1 }),
	makeSpec("mixing", "Color Mixing", 6, [
		E(0, 3, "E"),
		FL(1, 3, "red"),
		E(3, 0, "S", "yellow"),
		C(3, 3, ["E"]),
		T(5, 3, "green")
	], [], {
		solutionFilters: { "1,3": "blue" },
		trayCount: 2
	}),
	makeSpec("mixing", "Color Mixing", 6, [
		E(0, 2, "E", "red"),
		E(5, 2, "W", "blue"),
		C(2, 2, ["S"]),
		M(2, 4, "/"),
		T(5, 4, "purple")
	], ["2,4"], { trayCount: 1 }),
	makeSpec("mixing", "Color Mixing", 6, [
		E(0, 1, "E", "red"),
		O(1, 3),
		E(2, 5, "N", "yellow"),
		C(2, 1, ["E"]),
		M(4, 1, "/"),
		T(4, 4, "orange")
	], ["4,1"], { trayCount: 2 }),
	makeSpec("mixing", "Color Mixing", 6, [
		E(0, 1, "E", "blue"),
		E(2, 0, "S", "yellow"),
		C(2, 1, ["E"]),
		T(5, 1, "green"),
		E(0, 4, "E", "red"),
		E(2, 5, "N", "blue"),
		C(2, 4, ["E"]),
		T(5, 4, "purple")
	], [], { trayCount: 2 }),
	makeSpec("spectrum", "Spectrum", 6, [
		E(0, 2, "E"),
		FL(1, 2, "yellow"),
		P(2, 2, "A"),
		P(2, 4, "A"),
		T(4, 4, "red"),
		M(5, 4, "\\"),
		T(5, 1, "red")
	], ["5,4"], {
		solutionFilters: { "1,2": "red" },
		trayCount: 2
	}),
	makeSpec("spectrum", "Spectrum", 6, [
		E(0, 0, "E"),
		FL(1, 0, "red"),
		M(3, 0, "/"),
		P(3, 1, "A"),
		P(1, 4, "A"),
		T(1, 5, "blue")
	], ["3,0"], {
		solutionFilters: { "1,0": "blue" },
		trayCount: 2
	}),
	makeSpec("spectrum", "Spectrum", 6, [
		E(0, 1, "E"),
		FL(1, 1, "blue"),
		T(5, 1, "red"),
		E(0, 3, "E"),
		FL(1, 3, "yellow"),
		T(5, 3, "blue"),
		E(0, 5, "E"),
		FL(1, 5, "red"),
		T(5, 5, "yellow")
	], [], {
		solutionFilters: {
			"1,1": "red",
			"1,3": "blue",
			"1,5": "yellow"
		},
		trayCount: 2
	}),
	makeSpec("spectrum", "Spectrum", 6, [
		E(0, 3, "E", "red"),
		A(2, 3, ["N", "S"]),
		T(2, 1, "red"),
		FL(2, 4, "red"),
		T(2, 5, "blue")
	], [], {
		solutionFilters: { "2,4": "blue" },
		trayCount: 2
	}),
	makeSpec("spectrum", "Spectrum", 6, [
		E(0, 1, "E", "yellow"),
		T(1, 1, "yellow"),
		E(2, 5, "N", "red"),
		C(2, 1, ["E"]),
		T(5, 1, "orange")
	], [], { trayCount: 1 }),
	makeSpec("spectrum", "Spectrum", 7, [
		E(0, 3, "E", "red"),
		E(3, 0, "S", "blue"),
		C(3, 3, ["E"]),
		P(4, 3, "A"),
		O(5, 3),
		P(2, 5, "A"),
		T(6, 5, "purple")
	], [], { trayCount: 2 }),
	makeSpec("spectrum", "Spectrum", 7, [
		E(0, 2, "E", "blue"),
		E(2, 0, "S", "yellow"),
		C(2, 2, ["E"]),
		A(4, 2, ["S"]),
		M(4, 5, "\\"),
		T(1, 5, "green")
	], ["4,5"], { trayCount: 2 }),
	makeSpec("spectrum", "Spectrum", 7, [
		E(0, 1, "E"),
		FL(1, 1, "blue"),
		E(3, 6, "N", "yellow"),
		C(3, 1, ["E"]),
		M(5, 1, "/"),
		T(5, 5, "orange")
	], ["5,1"], {
		solutionFilters: { "1,1": "red" },
		trayCount: 2
	}),
	makeSpec("spectrum", "Spectrum", 7, [
		E(0, 1, "E", "red"),
		P(1, 1, "A"),
		O(2, 1),
		P(4, 1, "A"),
		T(6, 1, "red"),
		E(0, 5, "E", "blue"),
		P(1, 5, "B"),
		O(2, 5),
		P(4, 5, "B"),
		T(6, 5, "blue")
	], [], { trayCount: 2 }),
	makeSpec("spectrum", "Spectrum", 7, [
		E(0, 2, "E", "red"),
		E(2, 0, "S", "blue"),
		C(2, 2, ["E", "S"]),
		P(4, 2, "A"),
		P(4, 5, "A"),
		T(6, 5, "purple"),
		T(2, 6, "purple")
	], [], { trayCount: 2 }),
	makeSpec("fusion", "Twin Fusion", 7, [
		E(0, 2, "E", "red"),
		E(2, 0, "S", "blue"),
		C(2, 2, ["E"]),
		T(4, 2, "purple"),
		E(6, 5, "W", "yellow"),
		E(4, 6, "N", "red"),
		C(4, 5, ["W"]),
		T(1, 5, "orange")
	], [], { trayCount: 2 }),
	makeSpec("fusion", "Twin Fusion", 7, [
		E(0, 1, "E", "blue"),
		E(3, 0, "S", "yellow"),
		C(3, 1, ["E"]),
		M(5, 1, "/"),
		T(5, 4, "green"),
		E(0, 5, "E", "red"),
		E(2, 6, "N", "blue"),
		C(2, 5, ["E"]),
		T(4, 5, "purple")
	], ["5,1"], { trayCount: 2 }),
	makeSpec("fusion", "Twin Fusion", 7, [
		E(0, 3, "E", "red"),
		E(2, 0, "S", "blue"),
		C(2, 3, ["E"]),
		E(4, 6, "N", "yellow"),
		C(4, 3, ["E"]),
		M(6, 3, "\\"),
		T(6, 1, "white")
	], ["6,3"], { trayKeys: ["6,3"] }),
	makeSpec("fusion", "Twin Fusion", 7, [
		E(0, 2, "E", "red"),
		E(2, 0, "S", "red"),
		A(2, 2, ["E"], 2),
		E(4, 6, "N", "blue"),
		C(4, 2, ["E"]),
		T(6, 2, "purple")
	], [], { trayCount: 2 }),
	makeSpec("fusion", "Twin Fusion", 7, [
		E(0, 1, "E", "yellow"),
		P(1, 1, "A"),
		P(1, 4, "A"),
		E(3, 0, "S", "red"),
		C(3, 4, ["E"]),
		T(6, 4, "orange")
	], [], { trayCount: 2 }),
	makeSpec("fusion", "Twin Fusion", 7, [
		E(0, 2, "E"),
		FL(1, 2, "blue"),
		E(3, 0, "S"),
		FL(3, 1, "red"),
		C(3, 2, ["E"]),
		T(5, 2, "green"),
		E(0, 5, "E", "red"),
		E(3, 6, "N", "yellow"),
		C(3, 5, ["E"]),
		T(5, 5, "orange")
	], [], {
		solutionFilters: {
			"1,2": "blue",
			"3,1": "yellow"
		},
		trayCount: 2
	}),
	makeSpec("fusion", "Twin Fusion", 7, [
		E(0, 2, "E", "blue"),
		E(2, 0, "S", "yellow"),
		C(2, 2, ["E", "S"]),
		T(5, 2, "green"),
		E(0, 5, "E", "red"),
		C(2, 5, ["E"]),
		T(5, 5, "white")
	], [], { trayCount: 2 }),
	makeSpec("mastery", "Mastery", 7, [
		E(0, 1, "E", "red"),
		E(2, 0, "S", "blue"),
		C(2, 1, ["E"]),
		P(4, 1, "A"),
		O(5, 1),
		P(2, 4, "A"),
		T(6, 4, "purple")
	], [], { trayCount: 2 }),
	makeSpec("mastery", "Mastery", 7, [
		E(0, 2, "E", "yellow"),
		E(2, 0, "S", "red"),
		C(2, 2, ["E"]),
		A(4, 2, ["N", "S"]),
		M(4, 0, "\\"),
		T(6, 0, "orange"),
		M(4, 5, "/"),
		T(6, 5, "orange")
	], ["4,0", "4,5"], { trayCount: 2 }),
	makeSpec("mastery", "Mastery", 7, [
		E(0, 3, "E"),
		FL(1, 3, "yellow"),
		E(3, 0, "S"),
		FL(3, 1, "red"),
		C(3, 3, ["E"]),
		A(5, 3, ["N", "S"]),
		T(5, 1, "purple"),
		T(5, 5, "purple")
	], [], {
		solutionFilters: {
			"1,3": "red",
			"3,1": "blue"
		},
		trayCount: 3
	}),
	makeSpec("mastery", "Mastery", 7, [
		E(0, 1, "E", "blue"),
		E(2, 0, "S", "yellow"),
		C(2, 1, ["E"]),
		P(4, 1, "A"),
		P(1, 5, "A"),
		C(4, 5, ["E"]),
		E(4, 6, "N", "red"),
		T(6, 5, "white")
	], [], { trayCount: 3 }),
	makeSpec("mastery", "Mastery", 7, [
		E(0, 2, "E", "red"),
		E(2, 0, "S", "blue"),
		C(2, 2, ["E", "S"]),
		T(5, 2, "purple"),
		P(2, 4, "A"),
		P(4, 3, "A"),
		M(4, 5, "/"),
		E(5, 6, "N", "yellow"),
		C(5, 5, ["E"]),
		T(6, 5, "white")
	], ["4,5"], { trayCount: 3 })
].map((spec, idx) => finalizeLevel(spec, idx + 1));
function getLevelById(id) {
	return LEVELS.find((l) => l.id === id);
}
var TOTAL_LEVELS = LEVELS.length;
var TOTAL_POSSIBLE_STARS = TOTAL_LEVELS * 3;
// src/game/storage.ts
var PROGRESS_KEY = "laser_puzzle_progress_v1";
var SETTINGS_KEY = "laser_puzzle_settings_v1";
var DEFAULT_PROGRESS = {
	unlockedLevel: 1,
	levels: {},
	seenTutorials: []
};
var DEFAULT_SETTINGS = {
	sound: true,
	volume: .8,
	music: true,
	musicVolume: .45,
	buttonSounds: true,
	beamSpeed: "normal",
	haptics: true
};
function loadProgress() {
	if (typeof window === "undefined") return DEFAULT_PROGRESS;
	try {
		const raw = window.localStorage.getItem(PROGRESS_KEY);
		if (!raw) return DEFAULT_PROGRESS;
		const parsed = JSON.parse(raw);
		return {
			unlockedLevel: typeof parsed.unlockedLevel === "number" ? Math.max(1, Math.min(TOTAL_LEVELS, Math.floor(parsed.unlockedLevel))) : 1,
			levels: parsed.levels && typeof parsed.levels === "object" ? parsed.levels : {},
			seenTutorials: Array.isArray(parsed.seenTutorials) ? parsed.seenTutorials : []
		};
	} catch {
		return DEFAULT_PROGRESS;
	}
}
function saveProgress(progress) {
	if (typeof window === "undefined") return;
	try {
		window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
	} catch {}
}
function recordLevelCompletion(progress, levelId, stars, moves) {
	const prev = progress.levels[levelId];
	const bestStars = prev ? Math.max(prev.bestStars, stars) : stars;
	const bestMoves = prev ? Math.min(prev.bestMoves, moves) : moves;
	const next = {
		unlockedLevel: Math.min(TOTAL_LEVELS, Math.max(progress.unlockedLevel, levelId + 1)),
		levels: {
			...progress.levels,
			[levelId]: {
				bestStars,
				bestMoves
			}
		},
		seenTutorials: progress.seenTutorials
	};
	saveProgress(next);
	return next;
}
function markTutorialSeen(progress, id) {
	if (progress.seenTutorials.includes(id)) return progress;
	const next = {
		...progress,
		seenTutorials: [...progress.seenTutorials, id]
	};
	saveProgress(next);
	return next;
}
function clearTutorialsSeen(progress) {
	const next = {
		...progress,
		seenTutorials: []
	};
	saveProgress(next);
	return next;
}
function resetAllProgress() {
	saveProgress(DEFAULT_PROGRESS);
	return DEFAULT_PROGRESS;
}
function loadSettings() {
	if (typeof window === "undefined") return DEFAULT_SETTINGS;
	try {
		const raw = window.localStorage.getItem(SETTINGS_KEY);
		if (!raw) return DEFAULT_SETTINGS;
		const parsed = JSON.parse(raw);
		const rawVolume = typeof parsed.volume === "number" && Number.isFinite(parsed.volume) ? Math.max(0, Math.min(1, parsed.volume)) : DEFAULT_SETTINGS.volume;
		const rawMusicVolume = typeof parsed.musicVolume === "number" && Number.isFinite(parsed.musicVolume) ? Math.max(0, Math.min(1, parsed.musicVolume)) : DEFAULT_SETTINGS.musicVolume;
		return {
			sound: typeof parsed.sound === "boolean" ? parsed.sound : true,
			volume: rawVolume,
			music: typeof parsed.music === "boolean" ? parsed.music : DEFAULT_SETTINGS.music,
			musicVolume: rawMusicVolume,
			buttonSounds: typeof parsed.buttonSounds === "boolean" ? parsed.buttonSounds : DEFAULT_SETTINGS.buttonSounds,
			beamSpeed: parsed.beamSpeed === "fast" ? "fast" : "normal",
			haptics: typeof parsed.haptics === "boolean" ? parsed.haptics : true
		};
	} catch {
		return DEFAULT_SETTINGS;
	}
}
function saveSettings(settings) {
	if (typeof window === "undefined") return;
	try {
		window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
	} catch {}
}
function countTotalStars(progress) {
	return Object.values(progress.levels).reduce((sum, entry) => sum + (entry.bestStars || 0), 0);
}
function countCompletedLevels(progress) {
	return Object.keys(progress.levels).length;
}
// src/components/LevelSelect.tsx
var CHAPTER_ACCENT = {
	reflection: {
		hex: "#00E5FF",
		glow: "rgba(0, 229, 255, 0.34)",
		label: "Mirrors"
	},
	obstacles: {
		hex: "#60A5FA",
		glow: "rgba(96, 165, 250, 0.32)",
		label: "Blockers"
	},
	absorption: {
		hex: "#FFAE2B",
		glow: "rgba(255, 174, 43, 0.34)",
		label: "Absorbers"
	},
	filters: {
		hex: "#FB7185",
		glow: "rgba(251, 113, 133, 0.34)",
		label: "Filters"
	},
	portals: {
		hex: "#A78BFA",
		glow: "rgba(167, 139, 250, 0.34)",
		label: "Portals"
	},
	overcharge: {
		hex: "#FBBF24",
		glow: "rgba(251, 191, 36, 0.36)",
		label: "Multi-Beam"
	},
	mixing: {
		hex: "#C084FC",
		glow: "rgba(192, 132, 252, 0.36)",
		label: "RYB Mix"
	},
	spectrum: {
		hex: "#34D399",
		glow: "rgba(52, 211, 153, 0.34)",
		label: "Spectrum"
	},
	fusion: {
		hex: "#F472B6",
		glow: "rgba(244, 114, 182, 0.34)",
		label: "Dual Mix"
	},
	mastery: {
		hex: "#7DF6FF",
		glow: "rgba(125, 246, 255, 0.4)",
		label: "Mastery"
	}
};
var COLS = 5;
function getSerpentineCoords(idx) {
	const row = Math.floor(idx / COLS);
	const posInRow = idx % COLS;
	return {
		row,
		col: row % 2 === 0 ? posInRow : 4 - posInRow
	};
}
function buildSegmentPath(from, to) {
	const x1 = from.col * 100 + 50;
	const y1 = from.row * 100 + 50;
	const x2 = to.col * 100 + 50;
	const y2 = to.row * 100 + 50;
	if (from.row === to.row) return `M ${x1} ${y1} L ${x2} ${y2}`;
	const curveOut = from.col === 4 ? x1 + 26 : x1 - 26;
	return `M ${x1} ${y1} C ${curveOut} ${y1}, ${curveOut} ${(y1 + y2) / 2}, ${x2} ${y2}`;
}
function LevelSelect({ progress, onSelectLevel, onBack }) {
	const totalStars = countTotalStars(progress);
	const completedTotal = countCompletedLevels(progress);
	const overallPct = Math.round(completedTotal / TOTAL_LEVELS * 100);
	const starPct = Math.round(totalStars / TOTAL_POSSIBLE_STARS * 100);
	const nextLevelId = LEVELS.find((l) => l.id <= progress.unlockedLevel && !progress.levels[l.id])?.id ?? progress.unlockedLevel;
	const activeChapterId = import_react.useMemo(() => {
		return CHAPTERS.find((c) => nextLevelId >= c.range[0] && nextLevelId <= c.range[1])?.id ?? CHAPTERS[0].id;
	}, [nextLevelId]);
	const scrollToChapter = (chapterId) => {
		document.getElementById(`sector-${chapterId}`)?.scrollIntoView({
			behavior: "smooth",
			block: "start"
		});
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "relative h-[100dvh] w-full flex flex-col optical-room overflow-hidden",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "pointer-events-none fixed inset-0 optical-grid-bg",
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("header", {
				className: "relative z-20 shrink-0 pt-[env(safe-area-inset-top)] bg-[#0A0E16]/92 backdrop-blur-md border-b border-white/[0.08]",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "max-w-2xl mx-auto h-14 px-3 sm:px-5 flex items-center justify-between gap-3",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							onClick: onBack,
							"aria-label": "Back to menu",
							className: "min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[#C8D3E6] hover:bg-white/[0.07] hover:text-white active:scale-92 transition-all cursor-pointer",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(ArrowLeft, {
								className: "w-5 h-5",
								strokeWidth: 2
							})
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-col items-center leading-tight",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
								className: "text-[15px] sm:text-[16px] font-semibold tracking-tight text-[#F4F7FB]",
								children: "Journey Map"
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
								className: "text-[11px] text-[#7D8DA8] tabular-nums",
								children: [
									completedTotal,
									" / ",
									TOTAL_LEVELS,
									" cleared"
								]
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#131926] border border-white/[0.08] text-[12px] font-semibold text-[#F4F7FB] tabular-nums",
							"aria-label": `${totalStars} of ${TOTAL_POSSIBLE_STARS} stars`,
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx(Star, {
									className: "w-3.5 h-3.5 fill-[#FFD166] text-[#FFD166]",
									strokeWidth: 1.8
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: totalStars }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "text-[#5D6D88] font-normal",
									children: ["/ ", TOTAL_POSSIBLE_STARS]
								})
							]
						})
					]
				}), /* @__PURE__ */ import_jsx_runtime.jsx("nav", {
					"aria-label": "Chapters",
					className: "max-w-2xl mx-auto px-3 sm:px-5 pb-2.5 pt-1 flex items-center gap-1.5 overflow-x-auto no-scrollbar",
					children: CHAPTERS.map((ch) => {
						const levels = LEVELS.filter((l) => l.id >= ch.range[0] && l.id <= ch.range[1]);
						const cleared = levels.filter((l) => Boolean(progress.levels[l.id])).length;
						const unlocked = levels.some((l) => l.id <= progress.unlockedLevel);
						const isCurrentSector = ch.id === activeChapterId;
						const accent = CHAPTER_ACCENT[ch.id];
						return /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							onClick: () => scrollToChapter(ch.id),
							className: `shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-medium transition-all cursor-pointer active:scale-95 ${isCurrentSector ? "bg-[#152236] border-[#00E5FF]/55 text-white shadow-[0_0_12px_rgba(0,229,255,0.16)]" : unlocked ? "bg-[#101622] border-white/[0.08] text-[#B8C6DC] hover:border-white/[0.2] hover:text-white" : "bg-[#0C1018]/70 border-white/[0.04] text-[#56647D]"}`,
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "w-1.5 h-1.5 rounded-full shrink-0",
									style: {
										backgroundColor: unlocked ? accent.hex : "#3D485D",
										boxShadow: isCurrentSector ? `0 0 6px ${accent.hex}` : void 0
									}
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "tabular-nums opacity-70",
									children: ch.number
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "whitespace-nowrap",
									children: ch.title
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "tabular-nums text-[10px] text-[#6E809E]",
									children: [
										cleared,
										"/",
										levels.length
									]
								})
							]
						}, ch.id);
					})
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("main", {
				className: "relative z-10 flex-1 overflow-y-auto no-scrollbar",
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "max-w-2xl mx-auto px-3 sm:px-5 pt-4 pb-[max(2rem,env(safe-area-inset-bottom))] flex flex-col gap-5",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
						className: "rounded-2xl hardware-panel p-4 sm:p-5 flex items-center justify-between gap-4 animate-rise-fade",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex-1 min-w-0",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-center justify-between gap-2 mb-1.5",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "text-[11px] font-semibold uppercase tracking-[0.09em] text-[#7D90B0]",
									children: ["Up Next · Level ", String(nextLevelId).padStart(2, "0")]
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "text-[11px] font-medium text-[#8D9DB8] tabular-nums",
									children: [
										overallPct,
										"% · ",
										starPct,
										"% ★"
									]
								})]
							}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "h-2 w-full rounded-full bg-[#090D15] border border-white/[0.06] overflow-hidden",
								children: /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "h-full rounded-full transition-all duration-500",
									style: {
										width: `${Math.max(overallPct, completedTotal > 0 ? 4 : 0)}%`,
										background: starPct === 100 ? "linear-gradient(90deg, #FFD166 0%, #FFF2B2 100%)" : "linear-gradient(90deg, #0088FF 0%, #00E5FF 65%, #9CF8FF 100%)",
										boxShadow: starPct === 100 ? "0 0 12px rgba(255, 209, 102, 0.5)" : "0 0 12px rgba(0, 229, 255, 0.45)"
									}
								})
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							onClick: () => onSelectLevel(nextLevelId),
							className: "shrink-0 h-11 px-4 rounded-xl btn-optical-primary text-[13px] font-semibold flex items-center justify-center gap-1.5 active:scale-[0.96] transition-all cursor-pointer whitespace-nowrap",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Play, {
								className: "w-3.5 h-3.5 fill-current",
								strokeWidth: 2
							}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Resume" })]
						})]
					}), CHAPTERS.map((chapter, chapterIdx) => {
						const levels = LEVELS.filter((l) => l.id >= chapter.range[0] && l.id <= chapter.range[1]);
						const chapterCleared = levels.filter((l) => Boolean(progress.levels[l.id])).length;
						const chapterStars = levels.reduce((acc, lvl) => acc + (progress.levels[lvl.id]?.bestStars ?? 0), 0);
						const maxStars = levels.length * 3;
						const mastered = chapterStars === maxStars;
						const chapterUnlocked = levels.some((l) => l.id <= progress.unlockedLevel);
						const accent = CHAPTER_ACCENT[chapter.id];
						const totalRows = Math.ceil(levels.length / COLS);
						return /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
							id: `sector-${chapter.id}`,
							"aria-labelledby": `chapter-${chapter.id}`,
							style: { animationDelay: `${Math.min(chapterIdx * 45 + 40, 320)}ms` },
							className: `scroll-mt-28 rounded-3xl border px-3 sm:px-5 py-4 sm:py-5 transition-opacity animate-rise-fade ${chapterUnlocked ? "bg-[#0C111B]/90 border-white/[0.08] shadow-[0_14px_36px_rgba(0,0,0,0.42)]" : "bg-[#0A0E16]/70 border-white/[0.045] opacity-65"}`,
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-center justify-between gap-3 mb-4 px-1",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center gap-2.5 min-w-0",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "w-8 h-8 rounded-xl flex items-center justify-center text-[12px] font-bold tabular-nums shrink-0 border",
										style: {
											color: mastered ? "#FFD166" : chapterUnlocked ? accent.hex : "#5B6B85",
											borderColor: mastered ? "rgba(255, 209, 102, 0.4)" : chapterUnlocked ? `${accent.hex}44` : "rgba(255,255,255,0.06)",
											backgroundColor: mastered ? "rgba(255, 209, 102, 0.1)" : chapterUnlocked ? `${accent.hex}14` : "rgba(255,255,255,0.02)"
										},
										children: chapter.number
									}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex flex-col min-w-0",
										children: [/* @__PURE__ */ import_jsx_runtime.jsxs("h2", {
											id: `chapter-${chapter.id}`,
											className: "text-[15px] font-semibold text-[#F1F5FB] tracking-tight flex items-center gap-1.5 truncate",
											children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: chapter.title }), mastered && /* @__PURE__ */ import_jsx_runtime.jsx(Sparkles, {
												className: "w-3.5 h-3.5 text-[#FFD166] shrink-0",
												strokeWidth: 2,
												"aria-label": "Sector mastered"
											})]
										}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
											className: "text-[11px] text-[#7284A0] tabular-nums",
											children: [
												"Levels ",
												chapter.range[0],
												"–",
												chapter.range[1],
												" · ",
												accent.label
											]
										})]
									})]
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center gap-1.5 text-[12px] text-[#98A6BD] tabular-nums shrink-0",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx(Star, {
											className: `w-3.5 h-3.5 ${chapterStars > 0 ? "fill-[#FFD166] text-[#FFD166]" : "text-[#4A5872]"}`,
											strokeWidth: 1.8
										}),
										/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
											chapterStars,
											"/",
											maxStars
										] }),
										/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
											className: "text-[#4E5E7A] ml-1 hidden sm:inline",
											children: [
												"(",
												chapterCleared,
												"/",
												levels.length,
												")"
											]
										})
									]
								})]
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "relative w-full",
								style: { height: `${totalRows * 86}px` },
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("svg", {
									viewBox: `0 0 500 ${totalRows * 100}`,
									preserveAspectRatio: "none",
									className: "pointer-events-none absolute inset-0 w-full h-full",
									"aria-hidden": "true",
									children: levels.slice(0, -1).map((lvl, idx) => {
										const nextLvl = levels[idx + 1];
										const d = buildSegmentPath(getSerpentineCoords(idx), getSerpentineCoords(idx + 1));
										const bothCleared = Boolean(progress.levels[lvl.id]) && Boolean(progress.levels[nextLvl.id]);
										const leadLit = Boolean(progress.levels[lvl.id]) && nextLvl.id <= progress.unlockedLevel;
										const bothMastered = progress.levels[lvl.id]?.bestStars === 3 && progress.levels[nextLvl.id]?.bestStars === 3;
										return /* @__PURE__ */ import_jsx_runtime.jsxs("g", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("path", {
											d,
											fill: "none",
											stroke: "rgba(130, 160, 210, 0.14)",
											strokeWidth: "6",
											strokeLinecap: "round",
											strokeDasharray: leadLit ? void 0 : "8 10"
										}), (bothCleared || leadLit) && /* @__PURE__ */ import_jsx_runtime.jsx("path", {
											d,
											fill: "none",
											stroke: bothMastered ? "#FFD166" : accent.hex,
											strokeOpacity: bothCleared ? .72 : .45,
											strokeWidth: "4.5",
											strokeLinecap: "round"
										})] }, `path-${lvl.id}-${nextLvl.id}`);
									})
								}), levels.map((lvl, idx) => {
									const { row, col } = getSerpentineCoords(idx);
									const unlocked = lvl.id <= progress.unlockedLevel;
									const isCurrent = unlocked && lvl.id === nextLevelId && !progress.levels[lvl.id];
									const stars = progress.levels[lvl.id]?.bestStars ?? 0;
									const isMastered = stars === 3;
									const isCleared = stars > 0;
									const isFinale = idx === levels.length - 1;
									return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10",
										style: {
											left: `${(col + .5) / COLS * 100}%`,
											top: `${(row + .5) / totalRows * 100}%`
										},
										children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "relative flex items-center justify-center",
											children: [isCurrent && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
												"aria-hidden": "true",
												className: "pointer-events-none absolute -inset-1.5 rounded-full border-2 animate-emitter-beacon",
												style: { borderColor: accent.hex }
											}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
												type: "button",
												disabled: !unlocked,
												"aria-label": unlocked ? `Play Level ${lvl.id}, ${stars} of 3 stars` : `Level ${lvl.id}, locked`,
												"data-testid": `level-tile-${lvl.id}`,
												onClick: () => onSelectLevel(lvl.id),
												style: isCurrent ? {
													borderColor: accent.hex,
													boxShadow: `0 0 22px ${accent.glow}, inset 0 1px 0 rgba(255,255,255,0.22)`
												} : isCleared && !isMastered ? { borderColor: `${accent.hex}75` } : void 0,
												className: `relative flex flex-col items-center justify-center transition-all duration-180 border select-none ${isFinale ? "w-[50px] h-[50px] sm:w-[56px] sm:h-[56px] rounded-2xl" : "w-12 h-12 sm:w-[54px] sm:h-[54px] rounded-full"} ${unlocked ? isCurrent ? "bg-gradient-to-b from-[#1E3350] to-[#111C2C] text-white hover:-translate-y-0.5 active:scale-92 cursor-pointer" : isMastered ? "bg-gradient-to-b from-[#2B2313] to-[#151418] border-[#FFD166]/70 text-[#FFF5D6] shadow-[0_0_16px_rgba(255,209,102,0.18)] hover:border-[#FFD166] hover:-translate-y-0.5 active:scale-92 cursor-pointer" : isCleared ? "bg-gradient-to-b from-[#172437] to-[#101723] text-[#F4F7FB] hover:-translate-y-0.5 active:scale-92 cursor-pointer" : "bg-gradient-to-b from-[#161E2C] to-[#0F141E] border-[#2E3C54] text-[#DCE6F5] hover:border-[#6EEFFF]/65 hover:-translate-y-0.5 active:scale-92 cursor-pointer" : "bg-[#0C1018] border-[#1E2636] text-[#435066] cursor-not-allowed"}`,
												children: [
													isMastered && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
														className: "pointer-events-none absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#FFD166] text-[#111318] flex items-center justify-center shadow-[0_2px_6px_rgba(0,0,0,0.55)]",
														"aria-hidden": "true",
														children: /* @__PURE__ */ import_jsx_runtime.jsx(Check, {
															className: "w-2.5 h-2.5",
															strokeWidth: 3
														})
													}),
													isFinale && !isMastered && unlocked && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
														className: "pointer-events-none absolute -top-1.5 -right-1 w-4 h-4 rounded-full bg-[#152033] border border-white/25 flex items-center justify-center",
														style: { color: accent.hex },
														"aria-hidden": "true",
														children: /* @__PURE__ */ import_jsx_runtime.jsx(Crown, {
															className: "w-2.5 h-2.5",
															strokeWidth: 2.2
														})
													}),
													unlocked ? /* @__PURE__ */ import_jsx_runtime.jsx("span", {
														className: "text-[14px] sm:text-[15px] font-semibold tabular-nums leading-none",
														children: lvl.id
													}) : /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
														className: "flex flex-col items-center gap-0.5",
														children: [/* @__PURE__ */ import_jsx_runtime.jsx(Lock, {
															className: "w-3 h-3 text-[#3E4B61]",
															strokeWidth: 2
														}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
															className: "text-[10px] tabular-nums text-[#435066] leading-none",
															children: lvl.id
														})]
													})
												]
											})]
										}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "mt-1 h-3 flex items-center justify-center",
											children: isCurrent ? /* @__PURE__ */ import_jsx_runtime.jsx("span", {
												className: "px-1.5 py-[1px] rounded text-[8px] font-bold uppercase tracking-wider text-[#08101A]",
												style: { backgroundColor: accent.hex },
												children: "Next"
											}) : unlocked && isCleared ? /* @__PURE__ */ import_jsx_runtime.jsx(StarRow, {
												count: stars,
												size: 9,
												gap: "gap-0.5"
											}) : null
										})]
									}, lvl.id);
								})]
							})]
						}, chapter.id);
					})]
				})
			})
		]
	});
}
// src/components/TutorialDiagram.tsx
/** Minimal non-square SVG diagrams matching the updated optical shapes. */
function TutorialDiagram({ id }) {
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "flex items-center justify-center rounded-xl bg-[#090D15] border border-white/[0.08] p-4 shadow-inner",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("svg", {
			viewBox: "0 0 260 112",
			className: "w-full max-w-[260px] h-auto",
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("defs", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("filter", {
					id: "tut-glow-cyan",
					x: "-40%",
					y: "-40%",
					width: "180%",
					height: "180%",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("feGaussianBlur", {
						stdDeviation: "2.6",
						result: "b"
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("feMerge", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("feMergeNode", { in: "b" }), /* @__PURE__ */ import_jsx_runtime.jsx("feMergeNode", { in: "SourceGraphic" })] })]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("filter", {
					id: "tut-glow-amber",
					x: "-40%",
					y: "-40%",
					width: "180%",
					height: "180%",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("feGaussianBlur", {
						stdDeviation: "2.6",
						result: "b"
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("feMerge", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("feMergeNode", { in: "b" }), /* @__PURE__ */ import_jsx_runtime.jsx("feMergeNode", { in: "SourceGraphic" })] })]
				})] }),
				/* @__PURE__ */ import_jsx_runtime.jsxs("g", {
					stroke: "#182030",
					strokeWidth: "1",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("line", {
							x1: "20",
							y1: "56",
							x2: "240",
							y2: "56"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("line", {
							x1: "65",
							y1: "14",
							x2: "65",
							y2: "98"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("line", {
							x1: "130",
							y1: "14",
							x2: "130",
							y2: "98"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("line", {
							x1: "195",
							y1: "14",
							x2: "195",
							y2: "98"
						})
					]
				}),
				id === "mirrors" && /* @__PURE__ */ import_jsx_runtime.jsxs("g", { children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("path", {
						d: "M 42 56 L 130 56 L 130 22",
						fill: "none",
						stroke: "#00E5FF",
						strokeWidth: "7",
						strokeOpacity: "0.22",
						strokeLinecap: "round",
						strokeLinejoin: "round"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("path", {
						d: "M 42 56 L 130 56 L 130 22",
						fill: "none",
						stroke: "#00E5FF",
						strokeWidth: "2.4",
						strokeLinecap: "round",
						strokeLinejoin: "round",
						strokeDasharray: "16 16",
						className: "animate-tutorial-dash",
						filter: "url(#tut-glow-cyan)"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("path", {
						d: "M 42 56 L 130 56 L 130 22",
						fill: "none",
						stroke: "#FFFFFF",
						strokeWidth: "0.9",
						strokeLinecap: "round",
						strokeLinejoin: "round",
						strokeOpacity: "0.9"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("path", {
						d: "M 32 45 L 48 50 L 48 62 L 32 67 Z",
						fill: "#1D2636",
						stroke: "#4D6185",
						strokeWidth: "1.4",
						strokeLinejoin: "round"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "30",
						cy: "56",
						r: "11",
						fill: "#1D2636",
						stroke: "#00E5FF",
						strokeWidth: "1.5"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "30",
						cy: "56",
						r: "4",
						fill: "#FFFFFF"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "130",
						cy: "56",
						r: "18",
						fill: "none",
						stroke: "#2D3C57",
						strokeWidth: "1"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("line", {
						x1: "115",
						y1: "71",
						x2: "145",
						y2: "41",
						stroke: "#00E5FF",
						strokeWidth: "7",
						strokeOpacity: "0.35",
						strokeLinecap: "round"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("line", {
						x1: "115",
						y1: "71",
						x2: "145",
						y2: "41",
						stroke: "#FFFFFF",
						strokeWidth: "4.2",
						strokeLinecap: "round"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
						points: "130,10 140,20 130,30 120,20",
						fill: "#00E5FF",
						fillOpacity: "0.4",
						stroke: "#FFFFFF",
						strokeWidth: "1.5",
						filter: "url(#tut-glow-cyan)"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "130",
						cy: "20",
						r: "2.8",
						fill: "#FFFFFF"
					})
				] }),
				id === "obstacles" && /* @__PURE__ */ import_jsx_runtime.jsxs("g", { children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("path", {
						d: "M 42 56 L 112 56",
						fill: "none",
						stroke: "#00E5FF",
						strokeWidth: "7",
						strokeOpacity: "0.22",
						strokeLinecap: "round"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("path", {
						d: "M 42 56 L 112 56",
						fill: "none",
						stroke: "#00E5FF",
						strokeWidth: "2.4",
						strokeLinecap: "round",
						strokeDasharray: "14 14",
						className: "animate-tutorial-dash",
						filter: "url(#tut-glow-cyan)"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("path", {
						d: "M 32 45 L 48 50 L 48 62 L 32 67 Z",
						fill: "#1D2636",
						stroke: "#4D6185",
						strokeWidth: "1.4",
						strokeLinejoin: "round"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "30",
						cy: "56",
						r: "11",
						fill: "#1D2636",
						stroke: "#00E5FF",
						strokeWidth: "1.5"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
						points: "130,35 148,45.5 148,66.5 130,77 112,66.5 112,45.5",
						fill: "#1C2433",
						stroke: "#4A5A78",
						strokeWidth: "1.5",
						strokeLinejoin: "round"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
						points: "130,44 140,50 140,62 130,68 120,62 120,50",
						fill: "#10151F",
						stroke: "#2D394F",
						strokeWidth: "1",
						strokeLinejoin: "round"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
						points: "205,44 217,56 205,68 193,56",
						fill: "#151C28",
						stroke: "#53627D",
						strokeWidth: "1.5"
					})
				] }),
				id === "absorber-charge" && /* @__PURE__ */ import_jsx_runtime.jsxs("g", { children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("path", {
						d: "M 42 56 L 110 56",
						fill: "none",
						stroke: "#00E5FF",
						strokeWidth: "7",
						strokeOpacity: "0.22",
						strokeLinecap: "round"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("path", {
						d: "M 42 56 L 110 56",
						fill: "none",
						stroke: "#00E5FF",
						strokeWidth: "2.4",
						strokeLinecap: "round",
						strokeDasharray: "14 14",
						className: "animate-tutorial-dash",
						filter: "url(#tut-glow-cyan)"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("path", {
						d: "M 32 45 L 48 50 L 48 62 L 32 67 Z",
						fill: "#1D2636",
						stroke: "#4D6185",
						strokeWidth: "1.4",
						strokeLinejoin: "round"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "30",
						cy: "56",
						r: "11",
						fill: "#1D2636",
						stroke: "#00E5FF",
						strokeWidth: "1.5"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "132",
						cy: "56",
						r: "18",
						fill: "#141A24",
						stroke: "#3B4963",
						strokeWidth: "1.4"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "132",
						cy: "56",
						r: "15",
						fill: "none",
						stroke: "#FFAE2B",
						strokeWidth: "3",
						strokeDasharray: "66 32",
						strokeLinecap: "round",
						transform: "rotate(-90 132 56)",
						filter: "url(#tut-glow-amber)"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "132",
						cy: "56",
						r: "6",
						fill: "#FFD166"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
						points: "153,51 162,56 153,61",
						fill: "#FFAE2B"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
						points: "205,44 217,56 205,68 193,56",
						fill: "#151C28",
						stroke: "#8598B8",
						strokeWidth: "1.5"
					})
				] }),
				id === "absorber-source" && /* @__PURE__ */ import_jsx_runtime.jsxs("g", { children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("path", {
						d: "M 38 56 L 92 56",
						fill: "none",
						stroke: "#00E5FF",
						strokeWidth: "7",
						strokeOpacity: "0.22",
						strokeLinecap: "round"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("path", {
						d: "M 38 56 L 92 56",
						fill: "none",
						stroke: "#00E5FF",
						strokeWidth: "2.4",
						strokeLinecap: "round",
						strokeDasharray: "12 12",
						className: "animate-tutorial-dash",
						filter: "url(#tut-glow-cyan)"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("path", {
						d: "M 28 45 L 44 50 L 44 62 L 28 67 Z",
						fill: "#1D2636",
						stroke: "#4D6185",
						strokeWidth: "1.4",
						strokeLinejoin: "round"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "26",
						cy: "56",
						r: "10",
						fill: "#1D2636",
						stroke: "#00E5FF",
						strokeWidth: "1.5"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("path", {
						d: "M 128 56 L 185 56 L 185 24",
						fill: "none",
						stroke: "#FFAE2B",
						strokeWidth: "7",
						strokeOpacity: "0.24",
						strokeLinecap: "round",
						strokeLinejoin: "round"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("path", {
						d: "M 128 56 L 185 56 L 185 24",
						fill: "none",
						stroke: "#FFAE2B",
						strokeWidth: "2.4",
						strokeLinecap: "round",
						strokeLinejoin: "round",
						strokeDasharray: "12 12",
						className: "animate-tutorial-dash",
						filter: "url(#tut-glow-amber)"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "110",
						cy: "56",
						r: "17",
						fill: "#291E0D",
						stroke: "#FFAE2B",
						strokeWidth: "2",
						filter: "url(#tut-glow-amber)"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "110",
						cy: "56",
						r: "6.5",
						fill: "#FFFFFF"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("line", {
						x1: "172",
						y1: "69",
						x2: "198",
						y2: "43",
						stroke: "#FFAE2B",
						strokeWidth: "6",
						strokeOpacity: "0.4",
						strokeLinecap: "round"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("line", {
						x1: "172",
						y1: "69",
						x2: "198",
						y2: "43",
						stroke: "#FFFFFF",
						strokeWidth: "4",
						strokeLinecap: "round"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
						points: "185,11 195,21 185,31 175,21",
						fill: "#FFAE2B",
						fillOpacity: "0.42",
						stroke: "#FFFFFF",
						strokeWidth: "1.5",
						filter: "url(#tut-glow-amber)"
					})
				] }),
				id === "circuits" && /* @__PURE__ */ import_jsx_runtime.jsxs("g", { children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("path", {
						d: "M 38 56 L 122 56",
						fill: "none",
						stroke: "#00E5FF",
						strokeWidth: "7",
						strokeOpacity: "0.24",
						strokeLinecap: "round"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("path", {
						d: "M 38 56 L 122 56",
						fill: "none",
						stroke: "#00E5FF",
						strokeWidth: "2.4",
						strokeLinecap: "round",
						strokeDasharray: "12 12",
						className: "animate-tutorial-dash",
						filter: "url(#tut-glow-cyan)"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("path", {
						d: "M 154 56 L 210 56",
						fill: "none",
						stroke: "#FFAE2B",
						strokeWidth: "7",
						strokeOpacity: "0.24",
						strokeLinecap: "round"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("path", {
						d: "M 154 56 L 210 56",
						fill: "none",
						stroke: "#FFAE2B",
						strokeWidth: "2.4",
						strokeLinecap: "round",
						strokeDasharray: "12 12",
						className: "animate-tutorial-dash",
						filter: "url(#tut-glow-amber)"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "28",
						cy: "56",
						r: "10",
						fill: "#1D2636",
						stroke: "#00E5FF",
						strokeWidth: "1.5"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
						points: "81,45 92,56 81,67 70,56",
						fill: "#00E5FF",
						fillOpacity: "0.38",
						stroke: "#FFFFFF",
						strokeWidth: "1.5",
						filter: "url(#tut-glow-cyan)"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "138",
						cy: "56",
						r: "15",
						fill: "#291E0D",
						stroke: "#FFAE2B",
						strokeWidth: "2"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
						points: "214,45 225,56 214,67 203,56",
						fill: "#FFAE2B",
						fillOpacity: "0.38",
						stroke: "#FFFFFF",
						strokeWidth: "1.5",
						filter: "url(#tut-glow-amber)"
					})
				] }),
				id === "fixed-mirrors" && /* @__PURE__ */ import_jsx_runtime.jsxs("g", { children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("path", {
						d: "M 42 56 L 130 56 L 130 22",
						fill: "none",
						stroke: "#00E5FF",
						strokeWidth: "7",
						strokeOpacity: "0.22",
						strokeLinecap: "round",
						strokeLinejoin: "round"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("path", {
						d: "M 42 56 L 130 56 L 130 22",
						fill: "none",
						stroke: "#00E5FF",
						strokeWidth: "2.4",
						strokeLinecap: "round",
						strokeLinejoin: "round",
						strokeDasharray: "12 12",
						className: "animate-tutorial-dash",
						filter: "url(#tut-glow-cyan)"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "30",
						cy: "56",
						r: "10",
						fill: "#1D2636",
						stroke: "#00E5FF",
						strokeWidth: "1.5"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("line", {
						x1: "115",
						y1: "71",
						x2: "145",
						y2: "41",
						stroke: "#00E5FF",
						strokeWidth: "6",
						strokeOpacity: "0.35",
						strokeLinecap: "round"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("line", {
						x1: "115",
						y1: "71",
						x2: "145",
						y2: "41",
						stroke: "#D1E1F5",
						strokeWidth: "4",
						strokeLinecap: "round"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "115",
						cy: "71",
						r: "3.5",
						fill: "#242E40",
						stroke: "#9BB0CF",
						strokeWidth: "1.3"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "145",
						cy: "41",
						r: "3.5",
						fill: "#242E40",
						stroke: "#9BB0CF",
						strokeWidth: "1.3"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
						points: "130,10 140,20 130,30 120,20",
						fill: "#00E5FF",
						fillOpacity: "0.38",
						stroke: "#FFFFFF",
						strokeWidth: "1.5",
						filter: "url(#tut-glow-cyan)"
					})
				] }),
				id === "filters" && /* @__PURE__ */ import_jsx_runtime.jsxs("g", { children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("path", {
						d: "M 38 56 L 122 56",
						fill: "none",
						stroke: "#00E5FF",
						strokeWidth: "3",
						strokeLinecap: "round",
						filter: "url(#tut-glow-cyan)"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("path", {
						d: "M 138 56 L 210 56",
						fill: "none",
						stroke: "#FF3B5C",
						strokeWidth: "3",
						strokeLinecap: "round"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "28",
						cy: "56",
						r: "10",
						fill: "#1D2636",
						stroke: "#00E5FF",
						strokeWidth: "1.5"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "130",
						cy: "56",
						r: "15",
						fill: "#FF3B5C",
						fillOpacity: "0.24",
						stroke: "#FFA8B7",
						strokeWidth: "1.8"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "130",
						cy: "56",
						r: "5",
						fill: "#FF3B5C",
						stroke: "#FFFFFF",
						strokeWidth: "1"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
						points: "214,44 226,56 214,68 202,56",
						fill: "#FF3B5C",
						fillOpacity: "0.38",
						stroke: "#FFA8B7",
						strokeWidth: "1.5"
					})
				] }),
				id === "portals" && /* @__PURE__ */ import_jsx_runtime.jsxs("g", { children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("path", {
						d: "M 36 56 L 86 56",
						fill: "none",
						stroke: "#00E5FF",
						strokeWidth: "3",
						strokeLinecap: "round",
						filter: "url(#tut-glow-cyan)"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("path", {
						d: "M 186 56 L 228 56",
						fill: "none",
						stroke: "#00E5FF",
						strokeWidth: "3",
						strokeLinecap: "round",
						filter: "url(#tut-glow-cyan)"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "26",
						cy: "56",
						r: "9",
						fill: "#1D2636",
						stroke: "#00E5FF",
						strokeWidth: "1.5"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "98",
						cy: "56",
						r: "16",
						fill: "none",
						stroke: "#A855F7",
						strokeWidth: "2.4",
						strokeDasharray: "7 5"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "98",
						cy: "56",
						r: "8",
						fill: "#A855F7",
						fillOpacity: "0.6"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "174",
						cy: "56",
						r: "16",
						fill: "none",
						stroke: "#A855F7",
						strokeWidth: "2.4",
						strokeDasharray: "7 5"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "174",
						cy: "56",
						r: "8",
						fill: "#A855F7",
						fillOpacity: "0.6"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("path", {
						d: "M 118 42 Q 136 22 154 42",
						fill: "none",
						stroke: "#E2C2FF",
						strokeWidth: "1.2",
						strokeDasharray: "4 4"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
						points: "232,46 242,56 232,66 222,56",
						fill: "#00E5FF",
						fillOpacity: "0.36",
						stroke: "#FFFFFF",
						strokeWidth: "1.4"
					})
				] }),
				id === "overcharge" && /* @__PURE__ */ import_jsx_runtime.jsxs("g", { children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("path", {
						d: "M 42 56 L 114 56",
						fill: "none",
						stroke: "#00E5FF",
						strokeWidth: "2.8",
						strokeLinecap: "round",
						filter: "url(#tut-glow-cyan)"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("path", {
						d: "M 132 16 L 132 38",
						fill: "none",
						stroke: "#00E5FF",
						strokeWidth: "2.8",
						strokeLinecap: "round",
						filter: "url(#tut-glow-cyan)"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("path", {
						d: "M 150 56 L 210 56",
						fill: "none",
						stroke: "#FFAE2B",
						strokeWidth: "3.2",
						strokeLinecap: "round",
						filter: "url(#tut-glow-amber)"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "132",
						cy: "56",
						r: "18",
						fill: "#1E180D",
						stroke: "#FFAE2B",
						strokeWidth: "1.8"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "132",
						cy: "43",
						r: "3",
						fill: "#FFD86B"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "132",
						cy: "69",
						r: "3",
						fill: "#FFD86B"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "132",
						cy: "56",
						r: "5.5",
						fill: "#FFFFFF"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
						points: "216,45 227,56 216,67 205,56",
						fill: "#FFAE2B",
						fillOpacity: "0.4",
						stroke: "#FFFFFF",
						strokeWidth: "1.4"
					})
				] }),
				id === "combiner" && /* @__PURE__ */ import_jsx_runtime.jsxs("g", { children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("path", {
						d: "M 42 56 L 114 56",
						fill: "none",
						stroke: "#FF3B5C",
						strokeWidth: "2.8",
						strokeLinecap: "round"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("path", {
						d: "M 130 16 L 130 38",
						fill: "none",
						stroke: "#3B82FF",
						strokeWidth: "2.8",
						strokeLinecap: "round"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("path", {
						d: "M 148 56 L 208 56",
						fill: "none",
						stroke: "#C05BFF",
						strokeWidth: "3.2",
						strokeLinecap: "round"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
						points: "122,38 138,38 148,48 148,64 138,74 122,74 112,64 112,48",
						fill: "#1A152B",
						stroke: "#D699FF",
						strokeWidth: "1.8"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "130",
						cy: "56",
						r: "6",
						fill: "#C05BFF",
						stroke: "#FFFFFF",
						strokeWidth: "1.2"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
						points: "214,45 225,56 214,67 203,56",
						fill: "#C05BFF",
						fillOpacity: "0.45",
						stroke: "#E6BDFF",
						strokeWidth: "1.5"
					})
				] }),
				id === "placement" && /* @__PURE__ */ import_jsx_runtime.jsxs("g", { children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "130",
						cy: "56",
						r: "21",
						fill: "rgba(0,229,255,0.08)",
						stroke: "#7DF6FF",
						strokeWidth: "1.6",
						strokeDasharray: "5 4"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("line", {
						x1: "115",
						y1: "71",
						x2: "145",
						y2: "41",
						stroke: "#CFE4FA",
						strokeWidth: "4",
						strokeLinecap: "round"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("path", {
						d: "M 130 96 L 130 80",
						fill: "none",
						stroke: "#7DF6FF",
						strokeWidth: "1.8",
						strokeLinecap: "round"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("polyline", {
						points: "124,85 130,78 136,85",
						fill: "none",
						stroke: "#7DF6FF",
						strokeWidth: "1.8",
						strokeLinecap: "round",
						strokeLinejoin: "round"
					})
				] })
			]
		})
	});
}
// src/components/Overlays.tsx
function TutorialModal({ tutorial, onDismiss }) {
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#05070B]/76 animate-fade-in",
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "tutorial-title",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "w-full max-w-[366px] rounded-2xl hardware-panel p-6 flex flex-col gap-4 animate-modal-enter",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx(TutorialDiagram, { id: tutorial.id }),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
					id: "tutorial-title",
					className: "text-[18px] font-semibold tracking-tight text-[#F4F7FB] mb-1.5",
					children: tutorial.title
				}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-[14px] leading-relaxed text-[#98A6BD]",
					children: tutorial.body
				})] }),
				/* @__PURE__ */ import_jsx_runtime.jsx("button", {
					type: "button",
					onClick: onDismiss,
					"data-testid": "tutorial-dismiss",
					className: "mt-1 w-full h-11 rounded-xl btn-optical-primary font-semibold text-[14px] active:scale-[0.985] transition-all cursor-pointer",
					children: "Start"
				})
			]
		})
	});
}
function VictoryModal({ levelId, stars, moves, parMoves, streak, isNewBest, nextChapterTitle, onNext, onReplay, onLevels }) {
	const isFinal = levelId >= TOTAL_LEVELS;
	const heading = isFinal ? "All Levels Complete" : stars === 3 ? "Perfect Alignment" : stars === 2 ? "Sharp Solution" : "Level Cleared";
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#05070B]/74 animate-fade-in",
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "victory-title",
		"data-testid": "victory-modal",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "relative w-full max-w-[360px] rounded-2xl hardware-panel p-7 flex flex-col items-center text-center animate-modal-enter overflow-hidden",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-72 h-48 rounded-full",
					style: { background: stars === 3 ? "radial-gradient(circle, rgba(255, 209, 102, 0.26) 0%, rgba(0, 229, 255, 0.16) 45%, transparent 72%)" : "radial-gradient(circle, rgba(0, 229, 255, 0.24) 0%, rgba(255, 174, 43, 0.12) 45%, transparent 72%)" },
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "relative text-[12px] font-medium tracking-[0.08em] uppercase text-[#7D90B0] tabular-nums mb-1",
					children: [
						"Level ",
						String(levelId).padStart(2, "0"),
						streak >= 2 && /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
							className: "text-[#FFD166] ml-2",
							children: [
								"· ",
								streak,
								" streak"
							]
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
					id: "victory-title",
					className: "relative text-[23px] font-semibold tracking-tight text-[#F4F7FB] mb-5",
					children: heading
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "relative flex items-center gap-3.5 mb-4",
					"aria-label": `Earned ${stars} of 3 stars`,
					children: [
						1,
						2,
						3
					].map((idx) => /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "animate-star-pop",
						style: { animationDelay: `${idx * 105}ms` },
						children: /* @__PURE__ */ import_jsx_runtime.jsx(StarIcon, {
							filled: idx <= stars,
							size: 38
						})
					}, idx))
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "relative flex items-center gap-2.5 text-[14px] text-[#98A6BD] tabular-nums mb-6",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
							moves,
							" ",
							moves === 1 ? "move" : "moves"
						] }),
						/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							"aria-hidden": "true",
							children: "·"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: ["Par ", parMoves] }),
						isNewBest && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							"aria-hidden": "true",
							children: "·"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "text-[#7BF3FF] font-medium",
							children: "New best"
						})] })
					]
				}),
				!isFinal && nextChapterTitle && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "relative text-[12px] text-[#6E7F9B] mb-2.5 tabular-nums",
					children: [
						"Up next · Level ",
						String(levelId + 1).padStart(2, "0"),
						" · ",
						nextChapterTitle
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("button", {
					type: "button",
					"data-start": "true",
					"data-testid": "btn-next-level",
					onClick: isFinal ? onLevels : onNext,
					className: "relative w-full h-12 rounded-xl btn-optical-primary font-semibold text-[15px] active:scale-[0.985] transition-all cursor-pointer mb-3",
					children: isFinal ? "Journey Map" : "Next Level"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "relative flex items-center gap-6 text-[13px] font-medium text-[#98A6BD]",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						onClick: onReplay,
						className: "min-h-[40px] px-2 hover:text-white transition-colors cursor-pointer",
						children: stars < 3 ? "Try for 3 ★" : "Replay"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						onClick: onLevels,
						className: "min-h-[40px] px-2 hover:text-white transition-colors cursor-pointer",
						children: "Levels"
					})]
				})
			]
		})
	});
}
function SettingsModal({ settings, onUpdateSettings, onTestSound, onResetTutorials, onResetProgress, onClose }) {
	const [confirmReset, setConfirmReset] = import_react.useState(false);
	const [tutorialsResetMsg, setTutorialsResetMsg] = import_react.useState(false);
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#05070B]/74 animate-fade-in",
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "settings-title",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "w-full max-w-[366px] rounded-2xl hardware-panel p-6 animate-modal-enter",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex items-center justify-between mb-5",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
					id: "settings-title",
					className: "text-[18px] font-semibold tracking-tight text-[#F4F7FB]",
					children: "Settings"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
					type: "button",
					onClick: onClose,
					"aria-label": "Close settings",
					className: "min-w-[40px] min-h-[40px] -mr-2 flex items-center justify-center rounded-xl text-[#98A6BD] hover:bg-white/[0.08] hover:text-white transition-colors cursor-pointer",
					children: /* @__PURE__ */ import_jsx_runtime.jsx(X, {
						className: "w-5 h-5",
						strokeWidth: 1.9
					})
				})]
			}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-col divide-y divide-white/[0.07]",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "py-3.5 flex items-center justify-between",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "text-[14px] text-[#E6ECF6]",
							children: "Sound effects"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							role: "switch",
							"data-sound": "custom",
							"aria-checked": settings.sound,
							"aria-label": "Sound effects",
							onClick: () => onUpdateSettings({
								...settings,
								sound: !settings.sound
							}),
							className: `w-11 h-6 rounded-full transition-all relative cursor-pointer ${settings.sound ? "bg-[#00E5FF] shadow-[0_0_10px_rgba(0,229,255,0.4)]" : "bg-[#263145]"}`,
							children: /* @__PURE__ */ import_jsx_runtime.jsx("span", { className: `absolute top-1 left-1 w-4 h-4 rounded-full transition-transform ${settings.sound ? "translate-x-5 bg-[#090E16]" : "translate-x-0 bg-[#8C9BB5]"}` })
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: `py-3.5 flex flex-col gap-2.5 transition-opacity ${settings.sound ? "opacity-100" : "opacity-45"}`,
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
								htmlFor: "settings-volume",
								className: "text-[14px] text-[#E6ECF6]",
								children: "Volume"
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-center gap-3",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									"data-sound": "custom",
									disabled: !settings.sound,
									onClick: onTestSound,
									className: "text-[12px] font-medium text-[#7FE8FF] hover:text-white disabled:pointer-events-none transition-colors cursor-pointer",
									children: "Test"
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "text-[12px] text-[#98A6BD] tabular-nums w-8 text-right",
									children: [Math.round(settings.volume * 100), "%"]
								})]
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							id: "settings-volume",
							type: "range",
							min: 0,
							max: 100,
							step: 5,
							disabled: !settings.sound,
							value: Math.round(settings.volume * 100),
							onChange: (e) => {
								const nextVol = Number(e.target.value) / 100;
								onUpdateSettings({
									...settings,
									volume: nextVol
								});
							},
							onPointerUp: () => {
								if (settings.sound && settings.volume > 0) onTestSound();
							},
							className: "optical-slider",
							"aria-label": "Master sound volume",
							style: { background: `linear-gradient(to right, ${settings.sound ? "#00E5FF" : "#4B5B76"} 0%, ${settings.sound ? "#00E5FF" : "#4B5B76"} ${Math.round(settings.volume * 100)}%, #232E42 ${Math.round(settings.volume * 100)}%, #232E42 100%)` }
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: `py-3 flex items-center justify-between transition-opacity ${settings.sound ? "opacity-100" : "opacity-45"}`,
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "text-[14px] text-[#E6ECF6]",
							children: "Button touch sound"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							role: "switch",
							disabled: !settings.sound,
							"aria-checked": settings.buttonSounds,
							"aria-label": "Button touch sound",
							onClick: () => onUpdateSettings({
								...settings,
								buttonSounds: !settings.buttonSounds
							}),
							className: `w-11 h-6 rounded-full transition-all relative cursor-pointer disabled:cursor-not-allowed ${settings.buttonSounds && settings.sound ? "bg-[#00E5FF] shadow-[0_0_10px_rgba(0,229,255,0.4)]" : "bg-[#263145]"}`,
							children: /* @__PURE__ */ import_jsx_runtime.jsx("span", { className: `absolute top-1 left-1 w-4 h-4 rounded-full transition-transform ${settings.buttonSounds ? "translate-x-5 bg-[#090E16]" : "translate-x-0 bg-[#8C9BB5]"}` })
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "py-3 flex flex-col gap-2.5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "text-[14px] text-[#E6ECF6]",
								children: "Background music"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								role: "switch",
								"aria-checked": settings.music,
								"aria-label": "Background music",
								onClick: () => onUpdateSettings({
									...settings,
									music: !settings.music
								}),
								className: `w-11 h-6 rounded-full transition-all relative cursor-pointer ${settings.music ? "bg-[#00E5FF] shadow-[0_0_10px_rgba(0,229,255,0.4)]" : "bg-[#263145]"}`,
								children: /* @__PURE__ */ import_jsx_runtime.jsx("span", { className: `absolute top-1 left-1 w-4 h-4 rounded-full transition-transform ${settings.music ? "translate-x-5 bg-[#090E16]" : "translate-x-0 bg-[#8C9BB5]"}` })
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: `flex items-center gap-3 transition-opacity ${settings.music ? "opacity-100" : "opacity-45"}`,
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								id: "settings-music-volume",
								type: "range",
								min: 0,
								max: 100,
								step: 5,
								disabled: !settings.music,
								value: Math.round(settings.musicVolume * 100),
								onChange: (e) => onUpdateSettings({
									...settings,
									musicVolume: Number(e.target.value) / 100
								}),
								className: "optical-slider",
								"aria-label": "Background music volume",
								style: { background: `linear-gradient(to right, ${settings.music ? "#00E5FF" : "#4B5B76"} 0%, ${settings.music ? "#00E5FF" : "#4B5B76"} ${Math.round(settings.musicVolume * 100)}%, #232E42 ${Math.round(settings.musicVolume * 100)}%, #232E42 100%)` }
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
								className: "text-[12px] text-[#98A6BD] tabular-nums w-8 text-right shrink-0",
								children: [Math.round(settings.musicVolume * 100), "%"]
							})]
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "py-3.5 flex items-center justify-between",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "text-[14px] text-[#E6ECF6]",
							children: "Haptic feedback"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							role: "switch",
							"aria-checked": settings.haptics,
							"aria-label": "Haptic feedback",
							onClick: () => onUpdateSettings({
								...settings,
								haptics: !settings.haptics
							}),
							className: `w-11 h-6 rounded-full transition-all relative cursor-pointer ${settings.haptics ? "bg-[#00E5FF] shadow-[0_0_10px_rgba(0,229,255,0.4)]" : "bg-[#263145]"}`,
							children: /* @__PURE__ */ import_jsx_runtime.jsx("span", { className: `absolute top-1 left-1 w-4 h-4 rounded-full transition-transform ${settings.haptics ? "translate-x-5 bg-[#090E16]" : "translate-x-0 bg-[#8C9BB5]"}` })
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "py-3.5 flex items-center justify-between gap-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "text-[14px] text-[#E6ECF6]",
							children: "Beam speed"
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center p-1 rounded-lg bg-[#0A0E16] border border-white/[0.08]",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								onClick: () => onUpdateSettings({
									...settings,
									beamSpeed: "normal"
								}),
								className: `px-3 py-1 rounded-md text-[12px] font-medium transition-colors cursor-pointer ${settings.beamSpeed === "normal" ? "bg-[#1D283A] text-white" : "text-[#8C9BB5] hover:text-[#DCE6F5]"}`,
								children: "Normal"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								onClick: () => onUpdateSettings({
									...settings,
									beamSpeed: "fast"
								}),
								className: `px-3 py-1 rounded-md text-[12px] font-medium transition-colors cursor-pointer ${settings.beamSpeed === "fast" ? "bg-[#1D283A] text-white" : "text-[#8C9BB5] hover:text-[#DCE6F5]"}`,
								children: "Fast"
							})]
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "py-3.5 flex items-center justify-between",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "text-[14px] text-[#E6ECF6]",
							children: "Mechanic tutorials"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							onClick: () => {
								onResetTutorials();
								setTutorialsResetMsg(true);
							},
							className: "text-[13px] font-medium text-[#98A6BD] hover:text-white transition-colors cursor-pointer",
							children: tutorialsResetMsg ? "Restored" : "Show again"
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "pt-4 pb-1 flex items-center justify-between",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "text-[14px] text-[#E6ECF6]",
							children: "Saved progress"
						}), confirmReset ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								onClick: () => setConfirmReset(false),
								className: "px-2.5 py-1.5 text-[12px] font-medium text-[#98A6BD] hover:text-white cursor-pointer",
								children: "Cancel"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								onClick: () => {
									onResetProgress();
									setConfirmReset(false);
									onClose();
								},
								className: "px-3 py-1.5 rounded-lg bg-[#FF3B5C]/18 text-[#FF7B93] border border-[#FF3B5C]/40 text-[12px] font-semibold hover:bg-[#FF3B5C]/28 cursor-pointer",
								children: "Confirm"
							})]
						}) : /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							onClick: () => setConfirmReset(true),
							className: "text-[13px] font-medium text-[#FF7B93] hover:text-[#FF9AAD] transition-colors cursor-pointer",
							children: "Reset"
						})]
					})
				]
			})]
		})
	});
}
// src/components/TitleScreen.tsx
var SHOWCASE_LEVEL = {
	id: 0,
	chapter: "absorption",
	chapterTitle: "Showcase",
	size: 5,
	parMoves: 0,
	cells: [
		{
			x: 0,
			y: 1,
			kind: "emitter",
			dir: "E"
		},
		{
			x: 2,
			y: 1,
			kind: "mirror",
			initial: "\\",
			fixed: false
		},
		{
			x: 2,
			y: 3,
			kind: "absorber",
			emitDirs: ["E"]
		},
		{
			x: 4,
			y: 3,
			kind: "mirror",
			initial: "/",
			fixed: false
		},
		{
			x: 4,
			y: 1,
			kind: "target"
		},
		{
			x: 1,
			y: 3,
			kind: "obstacle"
		},
		{
			x: 3,
			y: 0,
			kind: "obstacle"
		}
	]
};
function TitleScreen({ nextLevelId, completedLevels, totalStars, onPlay, onOpenLevels, onOpenSettings }) {
	const showcaseSim = import_react.useMemo(() => simulateLaser(SHOWCASE_LEVEL, createInitialMirrors(SHOWCASE_LEVEL)), []);
	const showcaseMirrors = import_react.useMemo(() => createInitialMirrors(SHOWCASE_LEVEL), []);
	const [simTime, setSimTime] = import_react.useState(showcaseSim.totalDuration + .6);
	import_react.useEffect(() => {
		if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
			setSimTime(showcaseSim.totalDuration + .6);
			return;
		}
		let rafId = 0;
		let lastTs = performance.now();
		let elapsed = showcaseSim.totalDuration + .2;
		const cycleTotal = showcaseSim.totalDuration + 3.2;
		const tick = (now) => {
			const dt = Math.min((now - lastTs) / 1e3, .05);
			lastTs = now;
			elapsed = (elapsed + dt) % cycleTotal;
			setSimTime(elapsed);
			rafId = requestAnimationFrame(tick);
		};
		rafId = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(rafId);
	}, [showcaseSim.totalDuration]);
	return /* @__PURE__ */ import_jsx_runtime.jsxs("main", {
		className: "relative min-h-[100dvh] w-full flex flex-col items-center justify-center px-5 sm:px-6 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] optical-room overflow-x-hidden overflow-y-auto no-scrollbar",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "pointer-events-none fixed inset-0 optical-grid-bg",
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-[1fr_minmax(340px,430px)] gap-6 sm:gap-10 lg:gap-16 items-center",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-col items-center lg:items-start text-center lg:text-left order-1",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "mb-3.5 sm:mb-5 flex items-center gap-3.5 sm:gap-4 animate-rise-fade",
							style: { animationDelay: "30ms" },
							"aria-label": "Raypath : Laser Puzzle Game",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "relative w-14 h-14 sm:w-[72px] sm:h-[72px] rounded-[26%] overflow-hidden shrink-0 shadow-[0_12px_28px_rgba(0,0,0,0.6),0_0_24px_rgba(255,48,72,0.12)] transition-transform duration-300 hover:scale-[1.03]",
								children: /* @__PURE__ */ import_jsx_runtime.jsx("img", {
									src: "/assets/aistudio/file_00000000ba5c921199b7a6cb83eb9f6e_1ba209a0.png",
									alt: "Raypath logo",
									className: "w-full h-full object-cover scale-[1.20] select-none pointer-events-none",
									draggable: false
								})
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex flex-col items-start text-left",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
									className: "text-[32px] sm:text-[42px] font-bold tracking-[-0.03em] leading-none text-[#F4F7FB]",
									children: "Raypath"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "mt-1 sm:mt-1.5 text-[11px] sm:text-[13px] font-medium tracking-[0.14em] uppercase text-[#8D9DB8] leading-none",
									children: "Laser Puzzle Game"
								})]
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-[14px] sm:text-[15px] leading-relaxed text-[#98A6BD] max-w-[32ch] mb-5 sm:mb-8 animate-rise-fade",
							style: { animationDelay: "100ms" },
							children: "Bend electric light across optical mirrors. Charge fusion absorbers to spark chain reactions."
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "w-full max-w-[276px] flex flex-col gap-2.5 sm:gap-3 animate-rise-fade",
							style: { animationDelay: "165ms" },
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								"data-start": "true",
								onClick: onPlay,
								className: "w-full h-12 rounded-xl btn-optical-primary font-semibold text-[15px] tracking-tight hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap",
								children: completedLevels > 0 ? `Play Level ${nextLevelId}` : "Play"
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "grid grid-cols-2 gap-2.5 sm:gap-3",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									onClick: onOpenLevels,
									className: "h-11 rounded-xl btn-optical-secondary font-medium text-[14px] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap",
									children: "Levels"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									onClick: onOpenSettings,
									className: "h-11 rounded-xl btn-optical-secondary font-medium text-[14px] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap",
									children: "Settings"
								})]
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "mt-5 sm:mt-7 flex items-center gap-2.5 text-[12px] sm:text-[13px] text-[#73839E] tabular-nums animate-rise-fade",
							style: { animationDelay: "225ms" },
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
									completedLevels,
									" / ",
									TOTAL_LEVELS,
									" levels"
								] }),
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									"aria-hidden": "true",
									children: "·"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
									totalStars,
									" / ",
									TOTAL_POSSIBLE_STARS,
									" stars"
								] })
							]
						})
					]
				}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "w-full max-w-[270px] sm:max-w-[360px] lg:max-w-[430px] mx-auto order-2 pointer-events-none animate-board-enter",
					style: { animationDelay: "90ms" },
					children: /* @__PURE__ */ import_jsx_runtime.jsx(BoardView, {
						level: SHOWCASE_LEVEL,
						mirrors: showcaseMirrors,
						simulation: showcaseSim,
						simTime,
						interactive: false
					})
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "relative z-10 mt-10 text-[12px] text-[#4E5C75] tracking-wide hidden md:block animate-fade-in",
				style: { animationDelay: "290ms" },
				children: "Enter to play · Space to fire laser · Z to undo · R to reset"
			})
		]
	});
}
// node_modules/@capacitor/core/dist/index.js
/*! Capacitor: https://capacitorjs.com/ - MIT License */
var ExceptionCode;
(function(ExceptionCode) {
	/**
	* API is not implemented.
	*
	* This usually means the API can't be used because it is not implemented for
	* the current platform.
	*/
	ExceptionCode["Unimplemented"] = "UNIMPLEMENTED";
	/**
	* API is not available.
	*
	* This means the API can't be used right now because:
	*   - it is currently missing a prerequisite, such as network connectivity
	*   - it requires a particular platform or browser version
	*/
	ExceptionCode["Unavailable"] = "UNAVAILABLE";
})(ExceptionCode || (ExceptionCode = {}));
var CapacitorException = class extends Error {
	constructor(message, code, data) {
		super(message);
		this.message = message;
		this.code = code;
		this.data = data;
	}
};
var getPlatformId = (win) => {
	var _a, _b;
	if (win === null || win === void 0 ? void 0 : win.androidBridge) return "android";
	else if ((_b = (_a = win === null || win === void 0 ? void 0 : win.webkit) === null || _a === void 0 ? void 0 : _a.messageHandlers) === null || _b === void 0 ? void 0 : _b.bridge) return "ios";
	else return "web";
};
var createCapacitor = (win) => {
	const capCustomPlatform = win.CapacitorCustomPlatform || null;
	const cap = win.Capacitor || {};
	const Plugins = cap.Plugins = cap.Plugins || {};
	const getPlatform = () => {
		return capCustomPlatform !== null ? capCustomPlatform.name : getPlatformId(win);
	};
	const isNativePlatform = () => getPlatform() !== "web";
	const isPluginAvailable = (pluginName) => {
		const plugin = registeredPlugins.get(pluginName);
		if (plugin === null || plugin === void 0 ? void 0 : plugin.platforms.has(getPlatform())) return true;
		if (getPluginHeader(pluginName)) return true;
		return false;
	};
	const getPluginHeader = (pluginName) => {
		var _a;
		return (_a = cap.PluginHeaders) === null || _a === void 0 ? void 0 : _a.find((h) => h.name === pluginName);
	};
	const handleError = (err) => win.console.error(err);
	const registeredPlugins = /* @__PURE__ */ new Map();
	const registerPlugin = (pluginName, jsImplementations = {}) => {
		const registeredPlugin = registeredPlugins.get(pluginName);
		if (registeredPlugin) {
			console.warn(`Capacitor plugin "${pluginName}" already registered. Cannot register plugins twice.`);
			return registeredPlugin.proxy;
		}
		const platform = getPlatform();
		const pluginHeader = getPluginHeader(pluginName);
		let jsImplementation;
		const loadPluginImplementation = async () => {
			if (!jsImplementation && platform in jsImplementations) jsImplementation = typeof jsImplementations[platform] === "function" ? jsImplementation = await jsImplementations[platform]() : jsImplementation = jsImplementations[platform];
			else if (capCustomPlatform !== null && !jsImplementation && "web" in jsImplementations) jsImplementation = typeof jsImplementations["web"] === "function" ? jsImplementation = await jsImplementations["web"]() : jsImplementation = jsImplementations["web"];
			return jsImplementation;
		};
		const createPluginMethod = (impl, prop) => {
			var _a, _b;
			if (pluginHeader) {
				const methodHeader = pluginHeader === null || pluginHeader === void 0 ? void 0 : pluginHeader.methods.find((m) => prop === m.name);
				if (methodHeader) {
					if (methodHeader.rtype === "promise") return (options) => cap.nativePromise(pluginName, prop.toString(), options);
					else return (options, callback) => cap.nativeCallback(pluginName, prop.toString(), options, callback);
				} else if (impl) return (_a = impl[prop]) === null || _a === void 0 ? void 0 : _a.bind(impl);
			} else if (impl) return (_b = impl[prop]) === null || _b === void 0 ? void 0 : _b.bind(impl);
			else throw new CapacitorException(`"${pluginName}" plugin is not implemented on ${platform}`, ExceptionCode.Unimplemented);
		};
		const createPluginMethodWrapper = (prop) => {
			let remove;
			const wrapper = (...args) => {
				const p = loadPluginImplementation().then((impl) => {
					const fn = createPluginMethod(impl, prop);
					if (fn) {
						const p = fn(...args);
						remove = p === null || p === void 0 ? void 0 : p.remove;
						return p;
					} else throw new CapacitorException(`"${pluginName}.${prop}()" is not implemented on ${platform}`, ExceptionCode.Unimplemented);
				});
				if (prop === "addListener") p.remove = async () => remove();
				return p;
			};
			wrapper.toString = () => `${prop.toString()}() { [capacitor code] }`;
			Object.defineProperty(wrapper, "name", {
				value: prop,
				writable: false,
				configurable: false
			});
			return wrapper;
		};
		const addListener = createPluginMethodWrapper("addListener");
		const removeListener = createPluginMethodWrapper("removeListener");
		const addListenerNative = (eventName, callback) => {
			const call = addListener({ eventName }, callback).then((callbackId) => callbackId);
			const remove = async () => {
				const callbackId = await call;
				await removeListener({
					eventName,
					callbackId
				});
			};
			const p = new Promise((resolve) => call.then(() => resolve({ remove })));
			p.remove = async () => {
				console.warn(`Using addListener() without 'await' is deprecated.`);
				await remove();
			};
			return p;
		};
		const proxy = new Proxy({}, { get(_, prop) {
			switch (prop) {
				case "$$typeof": return;
				case "toJSON": return () => ({});
				case "addListener": return pluginHeader ? addListenerNative : addListener;
				case "removeListener": return removeListener;
				default: return createPluginMethodWrapper(prop);
			}
		} });
		Plugins[pluginName] = proxy;
		registeredPlugins.set(pluginName, {
			name: pluginName,
			proxy,
			platforms: /* @__PURE__ */ new Set([...Object.keys(jsImplementations), ...pluginHeader ? [platform] : []])
		});
		return proxy;
	};
	if (!cap.convertFileSrc) cap.convertFileSrc = (filePath) => filePath;
	cap.getPlatform = getPlatform;
	cap.handleError = handleError;
	cap.isNativePlatform = isNativePlatform;
	cap.isPluginAvailable = isPluginAvailable;
	cap.registerPlugin = registerPlugin;
	cap.Exception = CapacitorException;
	cap.DEBUG = !!cap.DEBUG;
	cap.isLoggingEnabled = !!cap.isLoggingEnabled;
	return cap;
};
var initCapacitorGlobal = (win) => win.Capacitor = createCapacitor(win);
var Capacitor = /*#__PURE__*/ initCapacitorGlobal(typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : {});
var registerPlugin = Capacitor.registerPlugin;
/**
* Base class web plugins should extend.
*/
var WebPlugin = class {
	constructor() {
		this.listeners = {};
		this.retainedEventArguments = {};
		this.windowListeners = {};
	}
	addListener(eventName, listenerFunc) {
		let firstListener = false;
		if (!this.listeners[eventName]) {
			this.listeners[eventName] = [];
			firstListener = true;
		}
		this.listeners[eventName].push(listenerFunc);
		const windowListener = this.windowListeners[eventName];
		if (windowListener && !windowListener.registered) this.addWindowListener(windowListener);
		if (firstListener) this.sendRetainedArgumentsForEvent(eventName);
		const remove = async () => this.removeListener(eventName, listenerFunc);
		return Promise.resolve({ remove });
	}
	async removeAllListeners() {
		this.listeners = {};
		for (const listener in this.windowListeners) this.removeWindowListener(this.windowListeners[listener]);
		this.windowListeners = {};
	}
	notifyListeners(eventName, data, retainUntilConsumed) {
		const listeners = this.listeners[eventName];
		if (!listeners) {
			if (retainUntilConsumed) {
				let args = this.retainedEventArguments[eventName];
				if (!args) args = [];
				args.push(data);
				this.retainedEventArguments[eventName] = args;
			}
			return;
		}
		listeners.forEach((listener) => listener(data));
	}
	hasListeners(eventName) {
		var _a;
		return !!((_a = this.listeners[eventName]) === null || _a === void 0 ? void 0 : _a.length);
	}
	registerWindowListener(windowEventName, pluginEventName) {
		this.windowListeners[pluginEventName] = {
			registered: false,
			windowEventName,
			pluginEventName,
			handler: (event) => {
				this.notifyListeners(pluginEventName, event);
			}
		};
	}
	unimplemented(msg = "not implemented") {
		return new Capacitor.Exception(msg, ExceptionCode.Unimplemented);
	}
	unavailable(msg = "not available") {
		return new Capacitor.Exception(msg, ExceptionCode.Unavailable);
	}
	async removeListener(eventName, listenerFunc) {
		const listeners = this.listeners[eventName];
		if (!listeners) return;
		const index = listeners.indexOf(listenerFunc);
		if (index !== -1) this.listeners[eventName].splice(index, 1);
		if (!this.listeners[eventName].length) this.removeWindowListener(this.windowListeners[eventName]);
	}
	addWindowListener(handle) {
		window.addEventListener(handle.windowEventName, handle.handler);
		handle.registered = true;
	}
	removeWindowListener(handle) {
		if (!handle) return;
		window.removeEventListener(handle.windowEventName, handle.handler);
		handle.registered = false;
	}
	sendRetainedArgumentsForEvent(eventName) {
		const args = this.retainedEventArguments[eventName];
		if (!args) return;
		delete this.retainedEventArguments[eventName];
		args.forEach((arg) => {
			this.notifyListeners(eventName, arg);
		});
	}
};
/******** END WEB VIEW PLUGIN ********/
/******** COOKIES PLUGIN ********/
/**
* Safely web encode a string value (inspired by js-cookie)
* @param str The string value to encode
*/
var encode = (str) => encodeURIComponent(str).replace(/%(2[346B]|5E|60|7C)/g, decodeURIComponent).replace(/[()]/g, escape);
/**
* Safely web decode a string value (inspired by js-cookie)
* @param str The string value to decode
*/
var decode = (str) => str.replace(/(%[\dA-F]{2})+/gi, decodeURIComponent);
var CapacitorCookiesPluginWeb = class extends WebPlugin {
	async getCookies() {
		const cookies = document.cookie;
		const cookieMap = {};
		cookies.split(";").forEach((cookie) => {
			if (cookie.length <= 0) return;
			let [key, value] = cookie.replace(/=/, "CAP_COOKIE").split("CAP_COOKIE");
			key = decode(key).trim();
			value = decode(value).trim();
			cookieMap[key] = value;
		});
		return cookieMap;
	}
	async setCookie(options) {
		try {
			const encodedKey = encode(options.key);
			const encodedValue = encode(options.value);
			const expires = options.expires ? `; expires=${options.expires.replace("expires=", "")}` : "";
			const path = (options.path || "/").replace("path=", "");
			const domain = options.url != null && options.url.length > 0 ? `domain=${options.url}` : "";
			document.cookie = `${encodedKey}=${encodedValue || ""}${expires}; path=${path}; ${domain};`;
		} catch (error) {
			return Promise.reject(error);
		}
	}
	async deleteCookie(options) {
		try {
			document.cookie = `${options.key}=; Max-Age=0`;
		} catch (error) {
			return Promise.reject(error);
		}
	}
	async clearCookies() {
		try {
			const cookies = document.cookie.split(";") || [];
			for (const cookie of cookies) document.cookie = cookie.replace(/^ +/, "").replace(/=.*/, `=;expires=${(/* @__PURE__ */ new Date()).toUTCString()};path=/`);
		} catch (error) {
			return Promise.reject(error);
		}
	}
	async clearAllCookies() {
		try {
			await this.clearCookies();
		} catch (error) {
			return Promise.reject(error);
		}
	}
};
registerPlugin("CapacitorCookies", { web: () => new CapacitorCookiesPluginWeb() });
/**
* Read in a Blob value and return it as a base64 string
* @param blob The blob value to convert to a base64 string
*/
var readBlobAsBase64 = async (blob) => new Promise((resolve, reject) => {
	const reader = new FileReader();
	reader.onload = () => {
		const base64String = reader.result;
		resolve(base64String.indexOf(",") >= 0 ? base64String.split(",")[1] : base64String);
	};
	reader.onerror = (error) => reject(error);
	reader.readAsDataURL(blob);
});
/**
* Normalize an HttpHeaders map by lowercasing all of the values
* @param headers The HttpHeaders object to normalize
*/
var normalizeHttpHeaders = (headers = {}) => {
	const originalKeys = Object.keys(headers);
	return Object.keys(headers).map((k) => k.toLocaleLowerCase()).reduce((acc, key, index) => {
		acc[key] = headers[originalKeys[index]];
		return acc;
	}, {});
};
/**
* Builds a string of url parameters that
* @param params A map of url parameters
* @param shouldEncode true if you should encodeURIComponent() the values (true by default)
*/
var buildUrlParams = (params, shouldEncode = true) => {
	if (!params) return null;
	return Object.entries(params).reduce((accumulator, entry) => {
		const [key, value] = entry;
		let encodedValue;
		let item;
		if (Array.isArray(value)) {
			item = "";
			value.forEach((str) => {
				encodedValue = shouldEncode ? encodeURIComponent(str) : str;
				item += `${key}=${encodedValue}&`;
			});
			item.slice(0, -1);
		} else {
			encodedValue = shouldEncode ? encodeURIComponent(value) : value;
			item = `${key}=${encodedValue}`;
		}
		return `${accumulator}&${item}`;
	}, "").substr(1);
};
/**
* Build the RequestInit object based on the options passed into the initial request
* @param options The Http plugin options
* @param extra Any extra RequestInit values
*/
var buildRequestInit = (options, extra = {}) => {
	const output = Object.assign({
		method: options.method || "GET",
		headers: options.headers
	}, extra);
	const type = normalizeHttpHeaders(options.headers)["content-type"] || "";
	if (typeof options.data === "string") output.body = options.data;
	else if (type.includes("application/x-www-form-urlencoded")) {
		const params = new URLSearchParams();
		for (const [key, value] of Object.entries(options.data || {})) params.set(key, value);
		output.body = params.toString();
	} else if (type.includes("multipart/form-data") || options.data instanceof FormData) {
		const form = new FormData();
		if (options.data instanceof FormData) options.data.forEach((value, key) => {
			form.append(key, value);
		});
		else for (const key of Object.keys(options.data)) form.append(key, options.data[key]);
		output.body = form;
		const headers = new Headers(output.headers);
		headers.delete("content-type");
		output.headers = headers;
	} else if (type.includes("application/json") || typeof options.data === "object") output.body = JSON.stringify(options.data);
	return output;
};
var CapacitorHttpPluginWeb = class extends WebPlugin {
	/**
	* Perform an Http request given a set of options
	* @param options Options to build the HTTP request
	*/
	async request(options) {
		const requestInit = buildRequestInit(options, options.webFetchExtra);
		const urlParams = buildUrlParams(options.params, options.shouldEncodeUrlParams);
		const url = urlParams ? `${options.url}?${urlParams}` : options.url;
		const response = await fetch(url, requestInit);
		const contentType = response.headers.get("content-type") || "";
		let { responseType = "text" } = response.ok ? options : {};
		if (contentType.includes("application/json")) responseType = "json";
		let data;
		let blob;
		switch (responseType) {
			case "arraybuffer":
			case "blob":
				blob = await response.blob();
				data = await readBlobAsBase64(blob);
				break;
			case "json":
				data = await response.json();
				break;
			default: data = await response.text();
		}
		const headers = {};
		response.headers.forEach((value, key) => {
			headers[key] = value;
		});
		return {
			data,
			headers,
			status: response.status,
			url: response.url
		};
	}
	/**
	* Perform an Http GET request given a set of options
	* @param options Options to build the HTTP request
	*/
	async get(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "GET" }));
	}
	/**
	* Perform an Http POST request given a set of options
	* @param options Options to build the HTTP request
	*/
	async post(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "POST" }));
	}
	/**
	* Perform an Http PUT request given a set of options
	* @param options Options to build the HTTP request
	*/
	async put(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "PUT" }));
	}
	/**
	* Perform an Http PATCH request given a set of options
	* @param options Options to build the HTTP request
	*/
	async patch(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "PATCH" }));
	}
	/**
	* Perform an Http DELETE request given a set of options
	* @param options Options to build the HTTP request
	*/
	async delete(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "DELETE" }));
	}
};
registerPlugin("CapacitorHttp", { web: () => new CapacitorHttpPluginWeb() });
/******** END HTTP PLUGIN ********/
/******** SYSTEM BARS PLUGIN ********/
/**
* Available status bar styles.
*/
var SystemBarsStyle;
(function(SystemBarsStyle) {
	/**
	* Light system bar content on a dark background.
	*
	* @since 8.0.0
	*/
	SystemBarsStyle["Dark"] = "DARK";
	/**
	* For dark system bar content on a light background.
	*
	* @since 8.0.0
	*/
	SystemBarsStyle["Light"] = "LIGHT";
	/**
	* The style is based on the device appearance or the underlying content.
	* If the device is using Dark mode, the system bars content will be light.
	* If the device is using Light mode, the system bars content will be dark.
	*
	* @since 8.0.0
	*/
	SystemBarsStyle["Default"] = "DEFAULT";
})(SystemBarsStyle || (SystemBarsStyle = {}));
/**
* Available system bar types.
*/
var SystemBarType;
(function(SystemBarType) {
	/**
	* The top status bar on both Android and iOS.
	*
	* @since 8.0.0
	*/
	SystemBarType["StatusBar"] = "StatusBar";
	/**
	* The navigation bar (or gesture bar on iOS) on both Android and iOS.
	*
	* @since 8.0.0
	*/
	SystemBarType["NavigationBar"] = "NavigationBar";
})(SystemBarType || (SystemBarType = {}));
var SystemBarsPluginWeb = class extends WebPlugin {
	async setStyle() {
		this.unavailable("not available for web");
	}
	async setAnimation() {
		this.unavailable("not available for web");
	}
	async show() {
		this.unavailable("not available for web");
	}
	async hide() {
		this.unavailable("not available for web");
	}
};
registerPlugin("SystemBars", { web: () => new SystemBarsPluginWeb() });
// \0vite/preload-helper.js
var scriptRel = "modulepreload";
var assetsURL = function(dep) {
	return "/" + dep;
};
var seen = {};
var failedCssLinks = {};
var isCssPreloadUrl = function isCssPreloadUrl(url) {
	return url.pathname.endsWith(".css");
};
var preloadOnce = function preloadOnce(seen, href, preload) {
	if (href in seen) return seen[href];
	const promise = preload();
	if (!promise) {
		seen[href] = void 0;
		return;
	}
	const preloadPromise = promise.then(() => {
		seen[href] = void 0;
	}, (err) => {
		delete seen[href];
		throw err;
	});
	seen[href] = preloadPromise;
	return preloadPromise;
};
var __vitePreload = function preload(baseModule, deps, importerUrl) {
	let promise = Promise.resolve();
	if (deps && deps.length > 0) {
		let preloadedHrefs;
		const cspNonceMeta = document.querySelector("meta[property=csp-nonce]");
		const cspNonce = cspNonceMeta?.nonce || cspNonceMeta?.getAttribute("nonce");
		function allSettled(promises) {
			return Promise.all(promises.map((p) => Promise.resolve(p).then((value) => ({
				status: "fulfilled",
				value
			}), (reason) => ({
				status: "rejected",
				reason
			}))));
		}
		function importMetaResolve(specifier) {
			if (import.meta.resolve) return new URL(import.meta.resolve(specifier));
			return new URL(
				specifier,
				/** #__KEEP__ */
				import.meta.url
			);
		}
		promise = allSettled(deps.map((depString) => {
			depString = assetsURL(depString, importerUrl);
			const dep = importMetaResolve(depString);
			const isCss = isCssPreloadUrl(dep);
			return preloadOnce(seen, dep.href, () => {
				if (preloadedHrefs === void 0) {
					preloadedHrefs = {
						all: /* @__PURE__ */ new Set(),
						styles: /* @__PURE__ */ new Set()
					};
					const links = document.getElementsByTagName("link");
					for (let i = links.length - 1; i >= 0; i--) {
						const link = links[i];
						preloadedHrefs.all.add(link.href);
						if (link.rel === "stylesheet") preloadedHrefs.styles.add(link.href);
					}
				}
				const preloadedHrefSet = isCss ? preloadedHrefs.styles : preloadedHrefs.all;
				const failedCssLink = isCss ? failedCssLinks[dep.href] : void 0;
				if (!failedCssLink && preloadedHrefSet.has(dep.href)) return;
				const link = document.createElement("link");
				link.rel = isCss ? "stylesheet" : scriptRel;
				if (!isCss) link.as = "script";
				link.crossOrigin = "";
				link.href = dep.href;
				if (cspNonce) link.setAttribute("nonce", cspNonce);
				if (failedCssLink) delete failedCssLinks[dep.href];
				if (failedCssLink?.isConnected) failedCssLink.replaceWith(link);
				else document.head.appendChild(link);
				if (isCss) return new Promise((res, rej) => {
					const handleSettle = (e) => {
						link.removeEventListener("load", handleSettle);
						link.removeEventListener("error", handleSettle);
						if (e.type === "error") {
							failedCssLinks[dep.href] = link;
							rej(/* @__PURE__ */ new Error(`Unable to preload CSS for ${dep}`));
						} else res(e);
					};
					link.addEventListener("load", handleSettle);
					link.addEventListener("error", handleSettle);
				});
			});
		}).filter((p) => p !== void 0));
	}
	function handlePreloadError(err) {
		const e = new Event("vite:preloadError", { cancelable: true });
		e.payload = err;
		window.dispatchEvent(e);
		if (!e.defaultPrevented) throw err;
	}
	return promise.then((res) => {
		for (const item of res || []) {
			if (item.status !== "rejected") continue;
			handlePreloadError(item.reason);
		}
		return baseModule().catch(handlePreloadError);
	});
};
var __vitePreloadThunk = (factory, deps, importerUrl) => __vitePreload(factory, deps, importerUrl).then((thunk) => thunk?.());
// node_modules/@capacitor/app/dist/esm/index.js
var App$1 = registerPlugin("App", { web: () => __vitePreloadThunk(() => import("./web-e_CGrUz2.js").then((m) => () => new m.AppWeb()), []) });
// node_modules/@capacitor/haptics/dist/esm/definitions.js
var ImpactStyle;
(function(ImpactStyle) {
	/**
	* A collision between large, heavy user interface elements
	*
	* @since 1.0.0
	*/
	ImpactStyle["Heavy"] = "HEAVY";
	/**
	* A collision between moderately sized user interface elements
	*
	* @since 1.0.0
	*/
	ImpactStyle["Medium"] = "MEDIUM";
	/**
	* A collision between small, light user interface elements
	*
	* @since 1.0.0
	*/
	ImpactStyle["Light"] = "LIGHT";
})(ImpactStyle || (ImpactStyle = {}));
var NotificationType;
(function(NotificationType) {
	/**
	* A notification feedback type indicating that a task has completed successfully
	*
	* @since 1.0.0
	*/
	NotificationType["Success"] = "SUCCESS";
	/**
	* A notification feedback type indicating that a task has produced a warning
	*
	* @since 1.0.0
	*/
	NotificationType["Warning"] = "WARNING";
	/**
	* A notification feedback type indicating that a task has failed
	*
	* @since 1.0.0
	*/
	NotificationType["Error"] = "ERROR";
})(NotificationType || (NotificationType = {}));
// node_modules/@capacitor/haptics/dist/esm/index.js
var Haptics = registerPlugin("Haptics", { web: () => __vitePreloadThunk(() => import("./web-cyMKMZFd.js").then((m) => () => new m.HapticsWeb()), []) });
// node_modules/@capacitor/splash-screen/dist/esm/index.js
var SplashScreen = registerPlugin("SplashScreen", { web: () => __vitePreloadThunk(() => import("./web-D-79v6DD.js").then((m) => () => new m.SplashScreenWeb()), []) });
// node_modules/@capacitor/status-bar/dist/esm/definitions.js
var Style;
(function(Style) {
	/**
	* Light text for dark backgrounds.
	*
	* @since 1.0.0
	*/
	Style["Dark"] = "DARK";
	/**
	* Dark text for light backgrounds.
	*
	* @since 1.0.0
	*/
	Style["Light"] = "LIGHT";
	/**
	* The style is based on the device appearance.
	* If the device is using Dark mode, the statusbar text will be light.
	* If the device is using Light mode, the statusbar text will be dark.
	*
	* @since 1.0.0
	*/
	Style["Default"] = "DEFAULT";
})(Style || (Style = {}));
var Animation;
(function(Animation) {
	/**
	* No animation during show/hide.
	*
	* @since 1.0.0
	*/
	Animation["None"] = "NONE";
	/**
	* Slide animation during show/hide.
	* It doesn't work on iOS 15+.
	*
	* @deprecated Use Animation.Fade or Animation.None instead.
	*
	* @since 1.0.0
	*/
	Animation["Slide"] = "SLIDE";
	/**
	* Fade animation during show/hide.
	*
	* @since 1.0.0
	*/
	Animation["Fade"] = "FADE";
})(Animation || (Animation = {}));
// node_modules/@capacitor/status-bar/dist/esm/index.js
var StatusBar = registerPlugin("StatusBar");
// src/mobile/capacitorBridge.ts
var initialized = false;
function isNativeAndroid() {
	return Capacitor.isNativePlatform() && Capacitor.getPlatform() === "android";
}
async function initCapacitorImmersive() {
	if (initialized || !Capacitor.isNativePlatform()) return;
	initialized = true;
	try {
		await StatusBar.setOverlaysWebView({ overlay: true });
		await StatusBar.setStyle({ style: Style.Dark });
		if (isNativeAndroid()) await StatusBar.setBackgroundColor({ color: "#080A0F" });
		await StatusBar.hide();
	} catch {}
	try {
		await SplashScreen.hide({ fadeOutDuration: 280 });
	} catch {}
}
function registerAndroidBackHandler(onBack) {
	if (!Capacitor.isNativePlatform()) return () => {};
	let removed = false;
	let listenerHandle = null;
	App$1.addListener("backButton", ({ canGoBack }) => {
		if (!onBack() && !canGoBack) App$1.exitApp();
	}).then((handle) => {
		if (removed) handle.remove();
		else listenerHandle = handle;
	});
	return () => {
		removed = true;
		if (listenerHandle) listenerHandle.remove();
	};
}
function triggerNativeHaptic(ms) {
	if (Capacitor.isNativePlatform()) {
		const total = Array.isArray(ms) ? ms.reduce((a, b) => a + b, 0) : ms;
		if (Array.isArray(ms) && ms.length > 2) Haptics.notification({ type: NotificationType.Success }).catch(() => {});
		else if (total >= 20) Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {});
		else Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
		return;
	}
	if (typeof navigator !== "undefined" && navigator.vibrate) try {
		navigator.vibrate(ms);
	} catch {}
}
// src/game/audio.ts
/**
* Procedural Web Audio synthesizer for Raypath:
* - Separate SFX and Ambient Background Music buses (zero external files)
* - Lush, mind-refreshing ambient optical music (Fmaj9 -> Am9 -> Dm9 -> Cmaj9)
* - Crisp sci-fi SFX for laser ignition, mirror click, absorber charge/fire,
*   target chime, sequential star pops, hint pulse, streak sparkle, and UI taps.
*/
var AMBIENT_PROGRESSION = [
	{
		bass: 87.31,
		pad: [
			174.61,
			220,
			261.63,
			329.63,
			392
		],
		arp: [
			523.25,
			659.25,
			783.99,
			659.25,
			523.25,
			440,
			659.25,
			783.99
		]
	},
	{
		bass: 110,
		pad: [
			164.81,
			220,
			246.94,
			329.63,
			392
		],
		arp: [
			493.88,
			659.25,
			783.99,
			987.77,
			783.99,
			659.25,
			523.25,
			659.25
		]
	},
	{
		bass: 73.42,
		pad: [
			146.83,
			220,
			261.63,
			329.63,
			349.23
		],
		arp: [
			523.25,
			659.25,
			698.46,
			880,
			698.46,
			659.25,
			523.25,
			440
		]
	},
	{
		bass: 65.41,
		pad: [
			130.81,
			196,
			246.94,
			293.66,
			329.63
		],
		arp: [
			493.88,
			587.33,
			659.25,
			783.99,
			659.25,
			587.33,
			493.88,
			392
		]
	}
];
var LaserAudioEngine = class {
	constructor() {
		this.ctx = null;
		this.sfxGain = null;
		this.musicGain = null;
		this.musicDelay = null;
		this.musicFilter = null;
		this.noiseBuffer = null;
		this.enabled = true;
		this.volume = .8;
		this.buttonSoundsEnabled = true;
		this.hapticsEnabled = true;
		this.musicEnabled = true;
		this.musicVolume = .45;
		this.musicRunning = false;
		this.musicUnlocked = false;
		this.musicChordTimer = null;
		this.musicArpTimer = null;
		this.chordIndex = 0;
		this.arpIndex = 0;
	}
	setEnabled(enabled) {
		this.enabled = enabled;
		if (this.sfxGain && this.ctx) this.sfxGain.gain.setTargetAtTime(enabled ? this.volume : 0, this.ctx.currentTime, .015);
	}
	setVolume(volume) {
		this.volume = Math.max(0, Math.min(1, volume));
		if (this.sfxGain && this.ctx && this.enabled) this.sfxGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, .015);
	}
	setMusicEnabled(enabled) {
		this.musicEnabled = enabled;
		if (!enabled) this.stopMusicLoop(false);
		else if (this.musicUnlocked) this.startMusicLoop();
	}
	setMusicVolume(volume) {
		this.musicVolume = Math.max(0, Math.min(1, volume));
		if (this.musicGain && this.ctx && this.musicEnabled) this.musicGain.gain.setTargetAtTime(this.musicVolume * .65, this.ctx.currentTime, .06);
	}
	setButtonSounds(enabled) {
		this.buttonSoundsEnabled = enabled;
	}
	setHaptics(enabled) {
		this.hapticsEnabled = enabled;
	}
	/** Creates or resumes the AudioContext and initializes SFX + Music buses. */
	initAudioContext() {
		if (typeof window === "undefined") return null;
		if (!this.ctx) {
			const AudioCtx = window.AudioContext || window.webkitAudioContext;
			if (!AudioCtx) return null;
			try {
				this.ctx = new AudioCtx();
			} catch {
				return null;
			}
		}
		if (!this.sfxGain) {
			this.sfxGain = this.ctx.createGain();
			this.sfxGain.gain.value = this.enabled ? this.volume : 0;
			this.sfxGain.connect(this.ctx.destination);
		}
		if (!this.musicGain) {
			this.musicGain = this.ctx.createGain();
			this.musicGain.gain.value = this.musicEnabled ? this.musicVolume * .65 : 0;
			this.musicGain.connect(this.ctx.destination);
			this.musicFilter = this.ctx.createBiquadFilter();
			this.musicFilter.type = "lowpass";
			this.musicFilter.frequency.value = 1850;
			this.musicFilter.Q.value = .6;
			this.musicFilter.connect(this.musicGain);
			this.musicDelay = this.ctx.createDelay(1.2);
			this.musicDelay.delayTime.value = .42;
			const delayFb = this.ctx.createGain();
			delayFb.gain.value = .36;
			const delayFilter = this.ctx.createBiquadFilter();
			delayFilter.type = "lowpass";
			delayFilter.frequency.value = 1400;
			this.musicDelay.connect(delayFilter);
			delayFilter.connect(delayFb);
			delayFb.connect(this.musicDelay);
			delayFilter.connect(this.musicGain);
		}
		if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
		return this.ctx;
	}
	ensureSfx() {
		if (!this.enabled || this.volume <= .001) return null;
		const ctx = this.initAudioContext();
		if (!ctx || !this.sfxGain) return null;
		this.sfxGain.gain.setTargetAtTime(this.volume, ctx.currentTime, .01);
		return {
			ctx,
			out: this.sfxGain
		};
	}
	/** Unlock audio & start serene ambient background music after first user gesture. */
	unlockAndStartMusic() {
		this.musicUnlocked = true;
		if (!this.initAudioContext()) return;
		if (this.musicEnabled) this.startMusicLoop();
	}
	startMusicLoop() {
		if (typeof window === "undefined" || !this.musicEnabled || this.musicRunning) return;
		const ctx = this.initAudioContext();
		if (!ctx || !this.musicGain || !this.musicFilter || !this.musicDelay) return;
		this.musicRunning = true;
		this.musicGain.gain.setTargetAtTime(this.musicVolume * .65, ctx.currentTime, .25);
		const playPadChord = () => {
			if (!this.musicRunning || !this.musicEnabled || !this.ctx || !this.musicFilter) return;
			const chord = AMBIENT_PROGRESSION[this.chordIndex % AMBIENT_PROGRESSION.length];
			this.chordIndex += 1;
			const now = this.ctx.currentTime;
			const chordDur = 8.4;
			const sub = this.ctx.createOscillator();
			const subG = this.ctx.createGain();
			sub.type = "sine";
			sub.frequency.setValueAtTime(chord.bass, now);
			subG.gain.setValueAtTime(1e-4, now);
			subG.gain.linearRampToValueAtTime(.075, now + 1.8);
			subG.gain.linearRampToValueAtTime(.055, now + 5.8);
			subG.gain.exponentialRampToValueAtTime(1e-4, now + chordDur);
			sub.connect(subG);
			subG.connect(this.musicFilter);
			sub.start(now);
			sub.stop(now + chordDur + .1);
			chord.pad.forEach((freq, idx) => {
				if (!this.ctx || !this.musicFilter) return;
				const osc = this.ctx.createOscillator();
				const g = this.ctx.createGain();
				osc.type = idx % 2 === 0 ? "sine" : "triangle";
				osc.frequency.setValueAtTime(freq * (1 + (idx - 2) * .0018), now);
				const peak = idx === 0 ? .042 : idx < 3 ? .032 : .022;
				g.gain.setValueAtTime(1e-4, now);
				g.gain.linearRampToValueAtTime(peak, now + 2.2 + idx * .15);
				g.gain.linearRampToValueAtTime(peak * .72, now + 5.6);
				g.gain.exponentialRampToValueAtTime(1e-4, now + chordDur);
				osc.connect(g);
				g.connect(this.musicFilter);
				osc.start(now);
				osc.stop(now + chordDur + .15);
			});
		};
		const playArpNote = () => {
			if (!this.musicRunning || !this.musicEnabled || !this.ctx || !this.musicFilter || !this.musicDelay) return;
			const chord = AMBIENT_PROGRESSION[Math.max(0, this.chordIndex - 1) % AMBIENT_PROGRESSION.length];
			const freq = chord.arp[this.arpIndex % chord.arp.length];
			this.arpIndex += 1;
			if (Math.random() > .22) {
				const now = this.ctx.currentTime;
				const osc = this.ctx.createOscillator();
				const g = this.ctx.createGain();
				osc.type = "sine";
				osc.frequency.setValueAtTime(freq, now);
				g.gain.setValueAtTime(1e-4, now);
				g.gain.linearRampToValueAtTime(.044 + Math.random() * .012, now + .025);
				g.gain.exponentialRampToValueAtTime(1e-4, now + 1.35);
				osc.connect(g);
				g.connect(this.musicFilter);
				g.connect(this.musicDelay);
				osc.start(now);
				osc.stop(now + 1.45);
			}
			const nextMs = Math.random() < .35 ? 1280 : 880;
			this.musicArpTimer = window.setTimeout(playArpNote, nextMs);
		};
		playPadChord();
		this.musicChordTimer = window.setInterval(playPadChord, 7200);
		this.musicArpTimer = window.setTimeout(playArpNote, 750);
	}
	stopMusicLoop(keepFlag = false) {
		if (!keepFlag) this.musicRunning = false;
		if (this.musicChordTimer !== null) {
			window.clearInterval(this.musicChordTimer);
			this.musicChordTimer = null;
		}
		if (this.musicArpTimer !== null) {
			window.clearTimeout(this.musicArpTimer);
			this.musicArpTimer = null;
		}
		if (this.musicGain && this.ctx) this.musicGain.gain.setTargetAtTime(0, this.ctx.currentTime, .18);
	}
	setTabHidden(hidden) {
		if (hidden) this.stopMusicLoop(false);
		else if (this.musicEnabled && this.musicUnlocked) this.startMusicLoop();
	}
	getNoiseBuffer(ctx) {
		if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) return this.noiseBuffer;
		const length = Math.floor(ctx.sampleRate * .25);
		const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
		const data = buffer.getChannelData(0);
		for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
		this.noiseBuffer = buffer;
		return buffer;
	}
	vibrate(ms) {
		if (!this.hapticsEnabled) return;
		triggerNativeHaptic(ms);
	}
	/** Subtle minimalist UI touch click for interactive buttons. */
	playButtonTap() {
		if (!this.buttonSoundsEnabled) return;
		const audio = this.ensureSfx();
		if (!audio) return;
		const { ctx, out } = audio;
		const now = ctx.currentTime;
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();
		osc.type = "sine";
		osc.frequency.setValueAtTime(640, now);
		osc.frequency.exponentialRampToValueAtTime(860, now + .024);
		gain.gain.setValueAtTime(.001, now);
		gain.gain.linearRampToValueAtTime(.045, now + .004);
		gain.gain.exponentialRampToValueAtTime(.001, now + .036);
		osc.connect(gain);
		gain.connect(out);
		osc.start(now);
		osc.stop(now + .042);
		const src = ctx.createBufferSource();
		src.buffer = this.getNoiseBuffer(ctx);
		const filter = ctx.createBiquadFilter();
		filter.type = "highpass";
		filter.frequency.value = 2600;
		const nGain = ctx.createGain();
		nGain.gain.setValueAtTime(.018, now);
		nGain.gain.exponentialRampToValueAtTime(.001, now + .014);
		src.connect(filter);
		filter.connect(nGain);
		nGain.connect(out);
		src.start(now);
		src.stop(now + .018);
	}
	/** Crisp precision titanium click + faint glass ping when rotating a mirror. */
	playMirrorRotate() {
		this.vibrate(8);
		const audio = this.ensureSfx();
		if (!audio) return;
		const { ctx, out } = audio;
		const now = ctx.currentTime;
		const jitter = (Math.random() - .5) * 44;
		const body = ctx.createOscillator();
		const bodyGain = ctx.createGain();
		body.type = "triangle";
		body.frequency.setValueAtTime(560 + jitter, now);
		body.frequency.exponentialRampToValueAtTime(250, now + .05);
		bodyGain.gain.setValueAtTime(.11, now);
		bodyGain.gain.exponentialRampToValueAtTime(.001, now + .062);
		body.connect(bodyGain);
		bodyGain.connect(out);
		body.start(now);
		body.stop(now + .068);
		const ping = ctx.createOscillator();
		const pingGain = ctx.createGain();
		ping.type = "sine";
		ping.frequency.setValueAtTime(1420 + jitter * 1.4, now);
		ping.frequency.exponentialRampToValueAtTime(1180, now + .07);
		pingGain.gain.setValueAtTime(.028, now);
		pingGain.gain.exponentialRampToValueAtTime(.001, now + .078);
		ping.connect(pingGain);
		pingGain.connect(out);
		ping.start(now);
		ping.stop(now + .085);
		const noise = ctx.createBufferSource();
		noise.buffer = this.getNoiseBuffer(ctx);
		const hp = ctx.createBiquadFilter();
		hp.type = "bandpass";
		hp.frequency.value = 3200;
		hp.Q.value = 1.4;
		const nGain = ctx.createGain();
		nGain.gain.setValueAtTime(.055, now);
		nGain.gain.exponentialRampToValueAtTime(.001, now + .016);
		noise.connect(hp);
		hp.connect(nGain);
		nGain.connect(out);
		noise.start(now);
		noise.stop(now + .02);
	}
	playUndo() {
		const audio = this.ensureSfx();
		if (!audio) return;
		const { ctx, out } = audio;
		const now = ctx.currentTime;
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();
		osc.type = "sine";
		osc.frequency.setValueAtTime(380, now);
		osc.frequency.exponentialRampToValueAtTime(220, now + .075);
		gain.gain.setValueAtTime(.065, now);
		gain.gain.exponentialRampToValueAtTime(.001, now + .085);
		osc.connect(gain);
		gain.connect(out);
		osc.start(now);
		osc.stop(now + .09);
	}
	playReset() {
		const audio = this.ensureSfx();
		if (!audio) return;
		const { ctx, out } = audio;
		const now = ctx.currentTime;
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();
		osc.type = "triangle";
		osc.frequency.setValueAtTime(320, now);
		osc.frequency.exponentialRampToValueAtTime(140, now + .14);
		gain.gain.setValueAtTime(.07, now);
		gain.gain.exponentialRampToValueAtTime(.001, now + .15);
		osc.connect(gain);
		gain.connect(out);
		osc.start(now);
		osc.stop(now + .16);
	}
	/** Sci-fi electric plasma ignition sound when turning the laser on. */
	playFireLaser() {
		this.vibrate(14);
		const audio = this.ensureSfx();
		if (!audio) return;
		const { ctx, out } = audio;
		const now = ctx.currentTime;
		const plasma = ctx.createOscillator();
		const plasmaFilter = ctx.createBiquadFilter();
		const plasmaGain = ctx.createGain();
		plasma.type = "sawtooth";
		plasma.frequency.setValueAtTime(110, now);
		plasma.frequency.exponentialRampToValueAtTime(260, now + .08);
		plasma.frequency.exponentialRampToValueAtTime(175, now + .3);
		plasmaFilter.type = "bandpass";
		plasmaFilter.frequency.setValueAtTime(240, now);
		plasmaFilter.frequency.exponentialRampToValueAtTime(1350, now + .09);
		plasmaFilter.frequency.exponentialRampToValueAtTime(520, now + .32);
		plasmaFilter.Q.value = 3.2;
		plasmaGain.gain.setValueAtTime(.001, now);
		plasmaGain.gain.linearRampToValueAtTime(.095, now + .022);
		plasmaGain.gain.exponentialRampToValueAtTime(.001, now + .34);
		plasma.connect(plasmaFilter);
		plasmaFilter.connect(plasmaGain);
		plasmaGain.connect(out);
		plasma.start(now);
		plasma.stop(now + .36);
		const core = ctx.createOscillator();
		const coreGain = ctx.createGain();
		core.type = "sine";
		core.frequency.setValueAtTime(220, now);
		core.frequency.exponentialRampToValueAtTime(700, now + .085);
		core.frequency.exponentialRampToValueAtTime(410, now + .25);
		coreGain.gain.setValueAtTime(.001, now);
		coreGain.gain.linearRampToValueAtTime(.09, now + .02);
		coreGain.gain.exponentialRampToValueAtTime(.001, now + .28);
		core.connect(coreGain);
		coreGain.connect(out);
		core.start(now);
		core.stop(now + .3);
		const spark = ctx.createBufferSource();
		spark.buffer = this.getNoiseBuffer(ctx);
		const sparkFilter = ctx.createBiquadFilter();
		sparkFilter.type = "highpass";
		sparkFilter.frequency.setValueAtTime(1800, now);
		sparkFilter.frequency.exponentialRampToValueAtTime(4200, now + .06);
		const sparkGain = ctx.createGain();
		sparkGain.gain.setValueAtTime(.05, now);
		sparkGain.gain.exponentialRampToValueAtTime(.001, now + .065);
		spark.connect(sparkFilter);
		sparkFilter.connect(sparkGain);
		sparkGain.connect(out);
		spark.start(now);
		spark.stop(now + .075);
	}
	playLaserOff() {
		const audio = this.ensureSfx();
		if (!audio) return;
		const { ctx, out } = audio;
		const now = ctx.currentTime;
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();
		osc.type = "sine";
		osc.frequency.setValueAtTime(420, now);
		osc.frequency.exponentialRampToValueAtTime(135, now + .13);
		gain.gain.setValueAtTime(.065, now);
		gain.gain.exponentialRampToValueAtTime(.001, now + .14);
		osc.connect(gain);
		gain.connect(out);
		osc.start(now);
		osc.stop(now + .15);
	}
	playReflect(isAmber) {
		const audio = this.ensureSfx();
		if (!audio) return;
		const { ctx, out } = audio;
		const now = ctx.currentTime;
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();
		osc.type = "sine";
		const base = isAmber ? 980 : 790;
		osc.frequency.setValueAtTime(base + (Math.random() - .5) * 40, now);
		osc.frequency.exponentialRampToValueAtTime(base * 1.12, now + .048);
		gain.gain.setValueAtTime(.036, now);
		gain.gain.exponentialRampToValueAtTime(.001, now + .06);
		osc.connect(gain);
		gain.connect(out);
		osc.start(now);
		osc.stop(now + .065);
	}
	playAbsorberCharge() {
		const audio = this.ensureSfx();
		if (!audio) return;
		const { ctx, out } = audio;
		const now = ctx.currentTime;
		const osc1 = ctx.createOscillator();
		const filter = ctx.createBiquadFilter();
		const g1 = ctx.createGain();
		osc1.type = "sawtooth";
		osc1.frequency.setValueAtTime(160, now);
		osc1.frequency.exponentialRampToValueAtTime(440, now + .44);
		filter.type = "lowpass";
		filter.frequency.setValueAtTime(340, now);
		filter.frequency.exponentialRampToValueAtTime(1900, now + .44);
		filter.Q.value = 3.8;
		g1.gain.setValueAtTime(.001, now);
		g1.gain.linearRampToValueAtTime(.065, now + .14);
		g1.gain.exponentialRampToValueAtTime(.001, now + .47);
		const lfo = ctx.createOscillator();
		const lfoGain = ctx.createGain();
		lfo.frequency.setValueAtTime(10, now);
		lfo.frequency.linearRampToValueAtTime(22, now + .44);
		lfoGain.gain.value = .022;
		lfo.connect(lfoGain);
		lfoGain.connect(g1.gain);
		osc1.connect(filter);
		filter.connect(g1);
		g1.connect(out);
		const osc2 = ctx.createOscillator();
		const g2 = ctx.createGain();
		osc2.type = "triangle";
		osc2.frequency.setValueAtTime(240, now);
		osc2.frequency.exponentialRampToValueAtTime(660, now + .44);
		g2.gain.setValueAtTime(.001, now);
		g2.gain.linearRampToValueAtTime(.05, now + .12);
		g2.gain.exponentialRampToValueAtTime(.001, now + .46);
		osc2.connect(g2);
		g2.connect(out);
		osc1.start(now);
		osc2.start(now);
		lfo.start(now);
		osc1.stop(now + .49);
		osc2.stop(now + .49);
		lfo.stop(now + .49);
	}
	playAbsorberFire() {
		this.vibrate([
			12,
			24,
			16
		]);
		const audio = this.ensureSfx();
		if (!audio) return;
		const { ctx, out } = audio;
		const now = ctx.currentTime;
		const sub = ctx.createOscillator();
		const subGain = ctx.createGain();
		sub.type = "sine";
		sub.frequency.setValueAtTime(155, now);
		sub.frequency.exponentialRampToValueAtTime(52, now + .22);
		subGain.gain.setValueAtTime(.14, now);
		subGain.gain.exponentialRampToValueAtTime(.001, now + .25);
		sub.connect(subGain);
		subGain.connect(out);
		sub.start(now);
		sub.stop(now + .26);
		[
			330,
			660,
			990
		].forEach((f, idx) => {
			const osc = ctx.createOscillator();
			const gain = ctx.createGain();
			osc.type = idx === 0 ? "triangle" : "sine";
			osc.frequency.setValueAtTime(f, now);
			osc.frequency.exponentialRampToValueAtTime(f * 1.4, now + .15);
			gain.gain.setValueAtTime(idx === 0 ? .068 : idx === 1 ? .045 : .024, now);
			gain.gain.exponentialRampToValueAtTime(.001, now + .26);
			osc.connect(gain);
			gain.connect(out);
			osc.start(now);
			osc.stop(now + .28);
		});
	}
	playTargetLock(index) {
		this.vibrate(14);
		const audio = this.ensureSfx();
		if (!audio) return;
		const { ctx, out } = audio;
		const pentatonic = [
			523.25,
			587.33,
			659.25,
			783.99,
			880,
			1046.5
		];
		const freq = pentatonic[Math.min(index, pentatonic.length - 1)];
		const now = ctx.currentTime;
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();
		osc.type = "sine";
		osc.frequency.setValueAtTime(freq, now);
		gain.gain.setValueAtTime(.001, now);
		gain.gain.linearRampToValueAtTime(.095, now + .014);
		gain.gain.exponentialRampToValueAtTime(.001, now + .42);
		osc.connect(gain);
		gain.connect(out);
		osc.start(now);
		osc.stop(now + .45);
		const over = ctx.createOscillator();
		const oGain = ctx.createGain();
		over.type = "sine";
		over.frequency.setValueAtTime(freq * 2, now);
		oGain.gain.setValueAtTime(.001, now);
		oGain.gain.linearRampToValueAtTime(.032, now + .01);
		oGain.gain.exponentialRampToValueAtTime(.001, now + .28);
		over.connect(oGain);
		oGain.connect(out);
		over.start(now);
		over.stop(now + .3);
	}
	playMiss() {
		const audio = this.ensureSfx();
		if (!audio) return;
		const { ctx, out } = audio;
		const now = ctx.currentTime;
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();
		osc.type = "sine";
		osc.frequency.setValueAtTime(175, now);
		osc.frequency.exponentialRampToValueAtTime(115, now + .19);
		gain.gain.setValueAtTime(.055, now);
		gain.gain.exponentialRampToValueAtTime(.001, now + .21);
		osc.connect(gain);
		gain.connect(out);
		osc.start(now);
		osc.stop(now + .23);
	}
	/** Delicate crystalline shimmer when revealing a subtle single-mirror hint. */
	playHintPulse() {
		const audio = this.ensureSfx();
		if (!audio) return;
		const { ctx, out } = audio;
		const now = ctx.currentTime;
		[880, 1174.66].forEach((freq, i) => {
			const start = now + i * .06;
			const osc = ctx.createOscillator();
			const gain = ctx.createGain();
			osc.type = "sine";
			osc.frequency.setValueAtTime(freq, start);
			gain.gain.setValueAtTime(.001, start);
			gain.gain.linearRampToValueAtTime(.05, start + .015);
			gain.gain.exponentialRampToValueAtTime(.001, start + .32);
			osc.connect(gain);
			gain.connect(out);
			osc.start(start);
			osc.stop(start + .35);
		});
	}
	/** Ascending chime synced to each star popping into the victory screen. */
	playStarPop(starIndex) {
		const audio = this.ensureSfx();
		if (!audio) return;
		const { ctx, out } = audio;
		const now = ctx.currentTime;
		const freqs = [
			659.25,
			880,
			1174.66
		];
		const freq = freqs[Math.min(Math.max(0, starIndex), freqs.length - 1)];
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();
		osc.type = "sine";
		osc.frequency.setValueAtTime(freq, now);
		gain.gain.setValueAtTime(.001, now);
		gain.gain.linearRampToValueAtTime(.068, now + .012);
		gain.gain.exponentialRampToValueAtTime(.001, now + .32);
		osc.connect(gain);
		gain.connect(out);
		osc.start(now);
		osc.stop(now + .35);
	}
	/** Rich celebratory harmonic level-up fanfare with shimmering chime tail. */
	playLevelComplete(hasStreak = false) {
		this.vibrate([
			14,
			30,
			22
		]);
		const audio = this.ensureSfx();
		if (!audio) return;
		const { ctx, out } = audio;
		const now = ctx.currentTime;
		const arpeggio = hasStreak ? [
			523.25,
			659.25,
			783.99,
			1046.5,
			1318.51,
			1567.98
		] : [
			523.25,
			659.25,
			783.99,
			1046.5,
			1318.51
		];
		arpeggio.forEach((freq, i) => {
			const start = now + i * .068;
			const isFinal = i === arpeggio.length - 1;
			const osc = ctx.createOscillator();
			const gain = ctx.createGain();
			osc.type = i % 2 === 0 ? "sine" : "triangle";
			osc.frequency.setValueAtTime(freq, start);
			gain.gain.setValueAtTime(.001, start);
			gain.gain.linearRampToValueAtTime(isFinal ? .095 : .072, start + .018);
			gain.gain.exponentialRampToValueAtTime(.001, start + (isFinal ? .98 : .56));
			osc.connect(gain);
			gain.connect(out);
			osc.start(start);
			osc.stop(start + (isFinal ? 1.05 : .6));
			if (i >= 2) {
				const bell = ctx.createOscillator();
				const bGain = ctx.createGain();
				bell.type = "sine";
				bell.frequency.setValueAtTime(freq * 2, start);
				bGain.gain.setValueAtTime(.001, start);
				bGain.gain.linearRampToValueAtTime(.028, start + .01);
				bGain.gain.exponentialRampToValueAtTime(.001, start + .44);
				bell.connect(bGain);
				bGain.connect(out);
				bell.start(start);
				bell.stop(start + .48);
			}
		});
	}
	playItemPlace() {
		this.vibrate(10);
		const audio = this.ensureSfx();
		if (!audio) return;
		const { ctx, out } = audio;
		const now = ctx.currentTime;
		const osc = ctx.createOscillator();
		const g = ctx.createGain();
		osc.type = "triangle";
		osc.frequency.setValueAtTime(340, now);
		osc.frequency.exponentialRampToValueAtTime(590, now + .055);
		g.gain.setValueAtTime(.001, now);
		g.gain.linearRampToValueAtTime(.095, now + .008);
		g.gain.exponentialRampToValueAtTime(.001, now + .095);
		osc.connect(g);
		g.connect(out);
		osc.start(now);
		osc.stop(now + .11);
	}
	playItemReturn() {
		const audio = this.ensureSfx();
		if (!audio) return;
		const { ctx, out } = audio;
		const now = ctx.currentTime;
		const osc = ctx.createOscillator();
		const g = ctx.createGain();
		osc.type = "sine";
		osc.frequency.setValueAtTime(480, now);
		osc.frequency.exponentialRampToValueAtTime(240, now + .075);
		g.gain.setValueAtTime(.06, now);
		g.gain.exponentialRampToValueAtTime(.001, now + .09);
		osc.connect(g);
		g.connect(out);
		osc.start(now);
		osc.stop(now + .1);
	}
	playFilterCycle() {
		this.vibrate(8);
		const audio = this.ensureSfx();
		if (!audio) return;
		const { ctx, out } = audio;
		const now = ctx.currentTime;
		const osc = ctx.createOscillator();
		const g = ctx.createGain();
		osc.type = "sine";
		osc.frequency.setValueAtTime(720 + Math.random() * 60, now);
		osc.frequency.exponentialRampToValueAtTime(1240, now + .08);
		g.gain.setValueAtTime(.001, now);
		g.gain.linearRampToValueAtTime(.065, now + .01);
		g.gain.exponentialRampToValueAtTime(.001, now + .11);
		osc.connect(g);
		g.connect(out);
		osc.start(now);
		osc.stop(now + .12);
	}
	playPortalWarp() {
		const audio = this.ensureSfx();
		if (!audio) return;
		const { ctx, out } = audio;
		const now = ctx.currentTime;
		const osc = ctx.createOscillator();
		const g = ctx.createGain();
		osc.type = "sine";
		osc.frequency.setValueAtTime(280, now);
		osc.frequency.exponentialRampToValueAtTime(980, now + .09);
		osc.frequency.exponentialRampToValueAtTime(420, now + .17);
		g.gain.setValueAtTime(.001, now);
		g.gain.linearRampToValueAtTime(.06, now + .025);
		g.gain.exponentialRampToValueAtTime(.001, now + .19);
		osc.connect(g);
		g.connect(out);
		osc.start(now);
		osc.stop(now + .21);
	}
	playCombinerFire() {
		this.vibrate([
			10,
			20,
			14
		]);
		const audio = this.ensureSfx();
		if (!audio) return;
		const { ctx, out } = audio;
		const now = ctx.currentTime;
		[
			392,
			587.33,
			783.99
		].forEach((f, idx) => {
			const osc = ctx.createOscillator();
			const g = ctx.createGain();
			osc.type = idx === 1 ? "triangle" : "sine";
			osc.frequency.setValueAtTime(f, now);
			osc.frequency.exponentialRampToValueAtTime(f * 1.18, now + .18);
			g.gain.setValueAtTime(.001, now);
			g.gain.linearRampToValueAtTime(idx === 0 ? .065 : .045, now + .02);
			g.gain.exponentialRampToValueAtTime(.001, now + .3);
			osc.connect(g);
			g.connect(out);
			osc.start(now);
			osc.stop(now + .32);
		});
	}
	playWrongColor() {
		const audio = this.ensureSfx();
		if (!audio) return;
		const { ctx, out } = audio;
		const now = ctx.currentTime;
		const osc = ctx.createOscillator();
		const g = ctx.createGain();
		osc.type = "sawtooth";
		const lp = ctx.createBiquadFilter();
		lp.type = "lowpass";
		lp.frequency.value = 620;
		osc.frequency.setValueAtTime(210, now);
		osc.frequency.linearRampToValueAtTime(145, now + .14);
		g.gain.setValueAtTime(.055, now);
		g.gain.exponentialRampToValueAtTime(.001, now + .16);
		osc.connect(lp);
		lp.connect(g);
		g.connect(out);
		osc.start(now);
		osc.stop(now + .18);
	}
	playPreview() {
		const audio = this.ensureSfx();
		if (!audio) return;
		const { ctx, out } = audio;
		const now = ctx.currentTime;
		[587.33, 880].forEach((freq, i) => {
			const start = now + i * .055;
			const osc = ctx.createOscillator();
			const gain = ctx.createGain();
			osc.type = "sine";
			osc.frequency.setValueAtTime(freq, start);
			gain.gain.setValueAtTime(.001, start);
			gain.gain.linearRampToValueAtTime(.075, start + .012);
			gain.gain.exponentialRampToValueAtTime(.001, start + .24);
			osc.connect(gain);
			gain.connect(out);
			osc.start(start);
			osc.stop(start + .26);
		});
	}
};
var soundEngine = new LaserAudioEngine();
// src/game/tutorials.ts
var TUTORIALS = {
	mirrors: {
		id: "mirrors",
		title: "Rotate Mirrors",
		body: "Tap any mirror to flip its angle and redirect the laser beam into the crystal target. Press Play to test your path.",
		caption: "Tap to rotate · Play to fire"
	},
	obstacles: {
		id: "obstacles",
		title: "Solid Obstacles",
		body: "Solid deflector pylons absorb and stop laser beams. Route your beam cleanly around them using mirrors.",
		caption: "Route around blocked paths"
	},
	"absorber-charge": {
		id: "absorber-charge",
		title: "Absorber Blocks",
		body: "Hit an absorber from any side to charge it with energy. Once full, it fires a new amber laser from its chevron.",
		caption: "Hit to charge the core"
	},
	"absorber-source": {
		id: "absorber-source",
		title: "Chain Reactions",
		body: "Charged absorbers become new laser sources. Aim their secondary beams through mirrors or other absorbers.",
		caption: "Absorbers power new chains"
	},
	circuits: {
		id: "circuits",
		title: "Multiple Targets",
		body: "Beams pass straight through crystal targets without stopping. Activate every target in one firing to clear the level.",
		caption: "Targets are pass-through"
	},
	"fixed-mirrors": {
		id: "fixed-mirrors",
		title: "Fixed Mirrors",
		body: "Pinned mirrors cannot be rotated. Use them as anchors and adjust the free mirrors to complete the circuit.",
		caption: "Pinned mirrors stay locked"
	},
	filters: {
		id: "filters",
		title: "Color Filters",
		body: "Colored targets only activate when struck by the matching beam color. Tap a color filter lens to cycle Red, Blue, and Yellow.",
		caption: "Tap filter to cycle R · B · Y"
	},
	portals: {
		id: "portals",
		title: "Quantum Portals",
		body: "Beams entering one portal ring instantly emerge from its matching pair traveling in the same direction and color.",
		caption: "Matching rings stay linked"
	},
	overcharge: {
		id: "overcharge",
		title: "Overcharged Absorber",
		body: "Rings with multiple charge sockets need two or more separate laser beams before they burst and fire forward.",
		caption: "Route 2+ beams into the core"
	},
	combiner: {
		id: "combiner",
		title: "Color Combiner",
		body: "Feed two primary colors into a combiner prism to blend a new beam: Red + Blue = Purple, Red + Yellow = Orange, Blue + Yellow = Green.",
		caption: "Blend two beams into one"
	},
	placement: {
		id: "placement",
		title: "Place Optical Items",
		body: "Some pieces wait in your tray below the grid. Tap or drag an item onto any empty cell, rotate mirrors anytime, and right-click or drag back to return it — even while the beam is live.",
		caption: "Tap tray item · Tap empty cell"
	}
};
// src/App.tsx
function App() {
	const [progress, setProgress] = import_react.useState(() => loadProgress());
	const [settings, setSettings] = import_react.useState(() => loadSettings());
	const [screen, setScreen] = import_react.useState(() => {
		if (typeof window !== "undefined") {
			if (new URLSearchParams(window.location.search).get("autostart") === "1") return "playing";
		}
		return "title";
	});
	const [currentLevelId, setCurrentLevelId] = import_react.useState(() => {
		const p = loadProgress();
		if (typeof window !== "undefined") {
			const params = new URLSearchParams(window.location.search);
			const lvlParam = Number(params.get("level"));
			if (lvlParam >= 1 && lvlParam <= LEVELS.length) return lvlParam;
			if (params.get("autostart") === "1") return 1;
		}
		return p.unlockedLevel;
	});
	const level = import_react.useMemo(() => getLevelById(currentLevelId) ?? LEVELS[0], [currentLevelId]);
	const [mirrors, setMirrors] = import_react.useState(() => createInitialMirrors(level));
	const [filters, setFilters] = import_react.useState(() => createInitialFilters(level));
	const [placed, setPlaced] = import_react.useState({});
	const [selectedTrayItemId, setSelectedTrayItemId] = import_react.useState(null);
	const [history, setHistory] = import_react.useState([]);
	const [moves, setMoves] = import_react.useState(0);
	const [simulation, setSimulation] = import_react.useState(null);
	const [simTime, setSimTime] = import_react.useState(0);
	const [isFiring, setIsFiring] = import_react.useState(false);
	const [liveEditTick, setLiveEditTick] = import_react.useState(0);
	const [nearMiss, setNearMiss] = import_react.useState(null);
	const [hintTarget, setHintTarget] = import_react.useState(null);
	const [missesOnLevel, setMissesOnLevel] = import_react.useState(0);
	const [victoryBurst, setVictoryBurst] = import_react.useState(false);
	const [sessionStreak, setSessionStreak] = import_react.useState(0);
	const [activeTutorial, setActiveTutorial] = import_react.useState(null);
	const [victory, setVictory] = import_react.useState(null);
	const [settingsOpen, setSettingsOpen] = import_react.useState(false);
	const [showSplash, setShowSplash] = import_react.useState(() => {
		if (typeof window !== "undefined") {
			const params = new URLSearchParams(window.location.search);
			if (params.get("autostart") === "1" || params.get("skipSplash") === "1") return false;
		}
		return true;
	});
	const rafRef = import_react.useRef(null);
	const firedEventsRef = import_react.useRef(/* @__PURE__ */ new Set());
	const targetLockCountRef = import_react.useRef(0);
	const completionTimerRef = import_react.useRef(null);
	const starTimersRef = import_react.useRef([]);
	import_react.useEffect(() => {
		soundEngine.setEnabled(settings.sound);
		soundEngine.setVolume(settings.volume);
		soundEngine.setButtonSounds(settings.buttonSounds);
		soundEngine.setMusicEnabled(settings.music);
		soundEngine.setMusicVolume(settings.musicVolume);
		soundEngine.setHaptics(settings.haptics);
	}, [
		settings.sound,
		settings.volume,
		settings.buttonSounds,
		settings.music,
		settings.musicVolume,
		settings.haptics
	]);
	import_react.useEffect(() => {
		initCapacitorImmersive();
		const unlock = () => soundEngine.unlockAndStartMusic();
		const onVisibility = () => soundEngine.setTabHidden(document.hidden);
		window.addEventListener("pointerdown", unlock, {
			once: true,
			passive: true
		});
		window.addEventListener("keydown", unlock, { once: true });
		document.addEventListener("visibilitychange", onVisibility);
		return () => {
			window.removeEventListener("pointerdown", unlock);
			window.removeEventListener("keydown", unlock);
			document.removeEventListener("visibilitychange", onVisibility);
			soundEngine.stopMusicLoop(false);
		};
	}, []);
	import_react.useEffect(() => {
		const onPointerClick = (e) => {
			const btn = e.target?.closest("button");
			if (!btn || btn.disabled) return;
			if (btn.getAttribute("data-sound") === "custom") return;
			if (btn.getAttribute("data-testid")?.startsWith("mirror-")) return;
			if (btn.getAttribute("data-testid")?.startsWith("filter-")) return;
			soundEngine.playButtonTap();
		};
		document.addEventListener("click", onPointerClick, true);
		return () => document.removeEventListener("click", onPointerClick, true);
	}, []);
	import_react.useEffect(() => {
		if (victory) document.body.dataset.state = "gameover";
		else if (screen === "playing") document.body.dataset.state = "playing";
		else document.body.dataset.state = "title";
	}, [screen, victory]);
	const clearStarTimers = import_react.useCallback(() => {
		for (const id of starTimersRef.current) window.clearTimeout(id);
		starTimersRef.current = [];
	}, []);
	const clearCompletionTimer = import_react.useCallback(() => {
		if (completionTimerRef.current !== null) {
			window.clearTimeout(completionTimerRef.current);
			completionTimerRef.current = null;
		}
	}, []);
	const stopBeam = import_react.useCallback(() => {
		if (rafRef.current !== null) {
			cancelAnimationFrame(rafRef.current);
			rafRef.current = null;
		}
		clearCompletionTimer();
		clearStarTimers();
		setIsFiring(false);
		setSimulation(null);
		setSimTime(0);
		setNearMiss(null);
		setVictoryBurst(false);
	}, [clearCompletionTimer, clearStarTimers]);
	const triggerVictory = import_react.useCallback((finalMoves) => {
		clearCompletionTimer();
		clearStarTimers();
		const stars = calculateStars(finalMoves, level.parMoves);
		const prevEntry = progress.levels[level.id];
		const isNewBest = !prevEntry || stars > prevEntry.bestStars || stars === prevEntry.bestStars && finalMoves < prevEntry.bestMoves;
		const nextStreak = sessionStreak + 1;
		const nextLevel = getLevelById(level.id + 1);
		setSessionStreak(nextStreak);
		setVictoryBurst(true);
		setHintTarget(null);
		setNearMiss(null);
		const updated = recordLevelCompletion(progress, level.id, stars, finalMoves);
		setProgress(updated);
		soundEngine.playLevelComplete(nextStreak >= 2);
		completionTimerRef.current = window.setTimeout(() => {
			setVictory({
				levelId: level.id,
				stars,
				moves: finalMoves,
				parMoves: level.parMoves,
				streak: nextStreak,
				isNewBest,
				nextChapterTitle: nextLevel?.chapterTitle
			});
			for (let s = 0; s < stars; s++) {
				const t = window.setTimeout(() => soundEngine.playStarPop(s), (s + 1) * 115);
				starTimersRef.current.push(t);
			}
		}, 640);
	}, [
		clearCompletionTimer,
		clearStarTimers,
		level.id,
		level.parMoves,
		progress,
		sessionStreak
	]);
	/**
	* Live beam rerouting: keeps the beam lit and immediately updates the optical path
	* whenever a mirror rotates, filter cycles, or tray item is placed/moved/returned!
	*/
	const rerouteLiveBeam = import_react.useCallback((nextMirrors, nextFilters, nextPlaced, nextMoves) => {
		if (!isFiring) return;
		if (rafRef.current !== null) {
			cancelAnimationFrame(rafRef.current);
			rafRef.current = null;
		}
		clearCompletionTimer();
		setVictoryBurst(false);
		const eff = buildEffectiveLevel(level, nextPlaced);
		const nextSim = simulateLaser(eff, nextMirrors, nextFilters);
		const unplaced = getUnplacedTrayItems(level, nextPlaced).length;
		setSimulation(nextSim);
		setSimTime(nextSim.totalDuration + .01);
		setLiveEditTick((t) => t + 1);
		if (nextSim.solved) triggerVictory(nextMoves);
		else setNearMiss(analyzeNearMiss(eff, nextSim, unplaced));
	}, [
		clearCompletionTimer,
		isFiring,
		level,
		triggerVictory
	]);
	const loadLevel = import_react.useCallback((id, showAutoTutorial = true) => {
		const target = getLevelById(id) ?? LEVELS[0];
		stopBeam();
		setVictory(null);
		setHintTarget(null);
		setMissesOnLevel(0);
		setSelectedTrayItemId(null);
		setCurrentLevelId(target.id);
		setMirrors(createInitialMirrors(target));
		setFilters(createInitialFilters(target));
		setPlaced({});
		setHistory([]);
		setMoves(0);
		setScreen("playing");
		if (showAutoTutorial && target.tutorialId && !progress.seenTutorials.includes(target.tutorialId)) setActiveTutorial(target.tutorialId);
		else setActiveTutorial(null);
	}, [progress.seenTutorials, stopBeam]);
	const handleStartFromTitle = import_react.useCallback(() => {
		const nextUnsolved = LEVELS.find((l) => l.id <= progress.unlockedLevel && !progress.levels[l.id])?.id ?? progress.unlockedLevel;
		loadLevel(nextUnsolved, true);
	}, [
		loadLevel,
		progress.levels,
		progress.unlockedLevel
	]);
	const handleToggleMirror = import_react.useCallback((x, y) => {
		if (victory || activeTutorial || settingsOpen) return;
		const k = cellKey(x, y);
		if (!mirrors[k]) return;
		const preCell = level.cells.find((c) => c.x === x && c.y === y);
		if (preCell?.kind === "mirror" && preCell.fixed) return;
		const nextMirrors = {
			...mirrors,
			[k]: oppositeOrientation(mirrors[k])
		};
		const nextMoves = moves + 1;
		if (hintTarget?.key === k) setHintTarget(null);
		setHistory((prev) => [...prev, {
			mirrors,
			filters,
			placed
		}]);
		setMirrors(nextMirrors);
		setMoves(nextMoves);
		soundEngine.playMirrorRotate();
		rerouteLiveBeam(nextMirrors, filters, placed, nextMoves);
	}, [
		activeTutorial,
		filters,
		hintTarget,
		level.cells,
		mirrors,
		moves,
		placed,
		rerouteLiveBeam,
		settingsOpen,
		victory
	]);
	const handleCycleFilter = import_react.useCallback((x, y) => {
		if (victory || activeTutorial || settingsOpen) return;
		const k = cellKey(x, y);
		if (!filters[k]) return;
		const preCell = level.cells.find((c) => c.x === x && c.y === y);
		if (preCell?.kind === "filter" && preCell.fixed) return;
		const nextFilters = {
			...filters,
			[k]: nextFilterColor(filters[k])
		};
		const nextMoves = moves + 1;
		if (hintTarget?.key === k) setHintTarget(null);
		setHistory((prev) => [...prev, {
			mirrors,
			filters,
			placed
		}]);
		setFilters(nextFilters);
		setMoves(nextMoves);
		soundEngine.playFilterCycle();
		rerouteLiveBeam(mirrors, nextFilters, placed, nextMoves);
	}, [
		activeTutorial,
		filters,
		hintTarget,
		level.cells,
		mirrors,
		moves,
		placed,
		rerouteLiveBeam,
		settingsOpen,
		victory
	]);
	const handlePlaceItem = import_react.useCallback((itemId, x, y) => {
		if (victory || activeTutorial || settingsOpen) return;
		const def = level.tray?.find((t) => t.id === itemId);
		if (!def) return;
		if (!isPlaceableCell(level, placed, x, y)) return;
		if (Object.values(placed).some((p) => p.itemId === itemId)) return;
		const k = cellKey(x, y);
		const nextPlaced = {
			...placed,
			[k]: {
				itemId,
				x,
				y
			}
		};
		const nextMirrors = def.kind === "mirror" ? {
			...mirrors,
			[k]: def.initial
		} : mirrors;
		const nextFilters = def.kind === "filter" ? {
			...filters,
			[k]: def.initialColor
		} : filters;
		const nextMoves = moves + 1;
		if (hintTarget?.kind === "place" && hintTarget.itemId === itemId) setHintTarget(null);
		setHistory((prev) => [...prev, {
			mirrors,
			filters,
			placed
		}]);
		setPlaced(nextPlaced);
		setMirrors(nextMirrors);
		setFilters(nextFilters);
		setMoves(nextMoves);
		setSelectedTrayItemId(null);
		soundEngine.playItemPlace();
		rerouteLiveBeam(nextMirrors, nextFilters, nextPlaced, nextMoves);
	}, [
		activeTutorial,
		filters,
		hintTarget,
		level,
		mirrors,
		moves,
		placed,
		rerouteLiveBeam,
		settingsOpen,
		victory
	]);
	const handleMovePlacedItem = import_react.useCallback((fromX, fromY, toX, toY) => {
		if (victory || activeTutorial || settingsOpen) return;
		const fromKey = cellKey(fromX, fromY);
		const existing = placed[fromKey];
		if (!existing) return;
		if (!isPlaceableCell(level, placed, toX, toY)) return;
		const toKey = cellKey(toX, toY);
		const nextPlaced = { ...placed };
		delete nextPlaced[fromKey];
		nextPlaced[toKey] = {
			itemId: existing.itemId,
			x: toX,
			y: toY
		};
		const nextMirrors = { ...mirrors };
		if (nextMirrors[fromKey]) {
			nextMirrors[toKey] = nextMirrors[fromKey];
			delete nextMirrors[fromKey];
		}
		const nextFilters = { ...filters };
		if (nextFilters[fromKey]) {
			nextFilters[toKey] = nextFilters[fromKey];
			delete nextFilters[fromKey];
		}
		setHistory((prev) => [...prev, {
			mirrors,
			filters,
			placed
		}]);
		setPlaced(nextPlaced);
		setMirrors(nextMirrors);
		setFilters(nextFilters);
		soundEngine.playItemPlace();
		rerouteLiveBeam(nextMirrors, nextFilters, nextPlaced, moves);
	}, [
		activeTutorial,
		filters,
		level,
		mirrors,
		moves,
		placed,
		rerouteLiveBeam,
		settingsOpen,
		victory
	]);
	const handleReturnPlacedItem = import_react.useCallback((x, y) => {
		if (victory || activeTutorial || settingsOpen) return;
		const k = cellKey(x, y);
		if (!placed[k]) return;
		const nextPlaced = { ...placed };
		delete nextPlaced[k];
		const nextMirrors = { ...mirrors };
		delete nextMirrors[k];
		const nextFilters = { ...filters };
		delete nextFilters[k];
		setHistory((prev) => [...prev, {
			mirrors,
			filters,
			placed
		}]);
		setPlaced(nextPlaced);
		setMirrors(nextMirrors);
		setFilters(nextFilters);
		soundEngine.playItemReturn();
		rerouteLiveBeam(nextMirrors, nextFilters, nextPlaced, moves);
	}, [
		activeTutorial,
		filters,
		mirrors,
		moves,
		placed,
		rerouteLiveBeam,
		settingsOpen,
		victory
	]);
	const handleReturnItemById = import_react.useCallback((itemId) => {
		const found = Object.values(placed).find((p) => p.itemId === itemId);
		if (found) handleReturnPlacedItem(found.x, found.y);
	}, [handleReturnPlacedItem, placed]);
	const handleReturnAllPlaced = import_react.useCallback(() => {
		if (victory || activeTutorial || settingsOpen) return;
		if (Object.keys(placed).length === 0) return;
		const nextMirrors = createInitialMirrors(level);
		const nextFilters = createInitialFilters(level);
		for (const [k, m] of Object.entries(mirrors)) if (!placed[k]) nextMirrors[k] = m;
		for (const [k, f] of Object.entries(filters)) if (!placed[k]) nextFilters[k] = f;
		setHistory((prev) => [...prev, {
			mirrors,
			filters,
			placed
		}]);
		setPlaced({});
		setMirrors(nextMirrors);
		setFilters(nextFilters);
		setSelectedTrayItemId(null);
		soundEngine.playItemReturn();
		rerouteLiveBeam(nextMirrors, nextFilters, {}, moves);
	}, [
		activeTutorial,
		filters,
		level,
		mirrors,
		moves,
		placed,
		rerouteLiveBeam,
		settingsOpen,
		victory
	]);
	const handleUndo = import_react.useCallback(() => {
		if (history.length === 0 || victory) return;
		const previous = history[history.length - 1];
		const nextMoves = Math.max(0, moves - 1);
		setHistory((prev) => prev.slice(0, -1));
		setMirrors(previous.mirrors);
		setFilters(previous.filters);
		setPlaced(previous.placed);
		setMoves(nextMoves);
		setHintTarget(null);
		setSelectedTrayItemId(null);
		soundEngine.playUndo();
		rerouteLiveBeam(previous.mirrors, previous.filters, previous.placed, nextMoves);
	}, [
		history,
		moves,
		rerouteLiveBeam,
		victory
	]);
	const handleReset = import_react.useCallback(() => {
		if (victory) setVictory(null);
		stopBeam();
		setHintTarget(null);
		setMissesOnLevel(0);
		setSelectedTrayItemId(null);
		setMirrors(createInitialMirrors(level));
		setFilters(createInitialFilters(level));
		setPlaced({});
		setHistory([]);
		setMoves(0);
		soundEngine.playReset();
	}, [
		level,
		stopBeam,
		victory
	]);
	const handleRequestHint = import_react.useCallback(() => {
		if (victory || activeTutorial || settingsOpen) return;
		const found = findOneHintTarget(level, mirrors, filters, placed);
		if (found) {
			setHintTarget(found);
			setNearMiss(null);
			if (found.kind === "place" && found.itemId) setSelectedTrayItemId(found.itemId);
			soundEngine.playHintPulse();
		} else soundEngine.playButtonTap();
	}, [
		activeTutorial,
		filters,
		level,
		mirrors,
		placed,
		settingsOpen,
		victory
	]);
	const handleFireLaser = import_react.useCallback(() => {
		if (victory || activeTutorial || settingsOpen) return;
		if (isFiring) {
			stopBeam();
			soundEngine.playLaserOff();
			return;
		}
		stopBeam();
		const eff = buildEffectiveLevel(level, placed);
		const sim = simulateLaser(eff, mirrors, filters);
		const unplaced = getUnplacedTrayItems(level, placed).length;
		setSimulation(sim);
		setSimTime(0);
		setIsFiring(true);
		setNearMiss(null);
		firedEventsRef.current = /* @__PURE__ */ new Set();
		targetLockCountRef.current = 0;
		soundEngine.playFireLaser();
		const speedMultiplier = settings.beamSpeed === "fast" ? 1.85 : 1;
		const endTime = sim.totalDuration;
		let lastTs = null;
		let elapsed = .008;
		setSimTime(elapsed);
		const step = (now) => {
			const dt = lastTs === null ? .016 * speedMultiplier : Math.max(0, Math.min((now - lastTs) / 1e3, .05)) * speedMultiplier;
			lastTs = now;
			elapsed += dt;
			setSimTime(elapsed);
			sim.events.forEach((ev, idx) => {
				if (!firedEventsRef.current.has(idx) && elapsed >= ev.time) {
					firedEventsRef.current.add(idx);
					if (ev.kind === "reflect") soundEngine.playReflect(ev.sourceKind === "absorber");
					else if (ev.kind === "absorber-hit") soundEngine.playAbsorberCharge();
					else if (ev.kind === "absorber-fire") soundEngine.playAbsorberFire();
					else if (ev.kind === "combiner-fire") soundEngine.playCombinerFire();
					else if (ev.kind === "portal") soundEngine.playPortalWarp();
					else if (ev.kind === "target-wrong-color") soundEngine.playWrongColor();
					else if (ev.kind === "target") {
						soundEngine.playTargetLock(targetLockCountRef.current);
						targetLockCountRef.current += 1;
					}
				}
			});
			if (elapsed >= endTime) {
				setSimTime(endTime + .01);
				rafRef.current = null;
				if (sim.solved) triggerVictory(moves);
				else {
					soundEngine.playMiss();
					setMissesOnLevel((c) => c + 1);
					setNearMiss(analyzeNearMiss(eff, sim, unplaced));
				}
				return;
			}
			rafRef.current = requestAnimationFrame(step);
		};
		rafRef.current = requestAnimationFrame(step);
	}, [
		activeTutorial,
		filters,
		isFiring,
		level,
		mirrors,
		moves,
		placed,
		settings.beamSpeed,
		settingsOpen,
		stopBeam,
		triggerVictory,
		victory
	]);
	import_react.useEffect(() => {
		return () => {
			if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
			clearCompletionTimer();
			clearStarTimers();
		};
	}, [clearCompletionTimer, clearStarTimers]);
	import_react.useEffect(() => {
		const onKeyDown = (e) => {
			if (settingsOpen) {
				if (e.key === "Escape") setSettingsOpen(false);
				return;
			}
			if (activeTutorial) {
				if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
					e.preventDefault();
					const updated = markTutorialSeen(progress, activeTutorial);
					setProgress(updated);
					setActiveTutorial(null);
				}
				return;
			}
			if (screen === "title") {
				if (e.key === "Enter" || e.key === " ") {
					e.preventDefault();
					handleStartFromTitle();
				}
				return;
			}
			if (victory) {
				if (e.key === "Enter" || e.key === " ") {
					e.preventDefault();
					if (victory.levelId < LEVELS.length) loadLevel(victory.levelId + 1, true);
					else {
						setVictory(null);
						setScreen("levels");
					}
				}
				return;
			}
			if (screen === "playing") {
				if (e.key === " ") {
					const tid = document.activeElement?.getAttribute("data-testid") ?? "";
					if (tid.startsWith("mirror-") || tid.startsWith("filter-") || tid.startsWith("tray-")) return;
					e.preventDefault();
					handleFireLaser();
				} else if (e.key === "z" || e.key === "Z") {
					e.preventDefault();
					handleUndo();
				} else if (e.key === "r" || e.key === "R") {
					e.preventDefault();
					handleReset();
				} else if (e.key === "h" || e.key === "H") {
					e.preventDefault();
					handleRequestHint();
				} else if (e.key === "Escape") {
					if (selectedTrayItemId) setSelectedTrayItemId(null);
					else {
						stopBeam();
						setScreen("levels");
					}
				}
			}
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [
		activeTutorial,
		handleFireLaser,
		handleRequestHint,
		handleReset,
		handleStartFromTitle,
		handleUndo,
		loadLevel,
		progress,
		screen,
		selectedTrayItemId,
		settingsOpen,
		stopBeam,
		victory
	]);
	import_react.useEffect(() => {
		return registerAndroidBackHandler(() => {
			if (settingsOpen) {
				setSettingsOpen(false);
				return true;
			}
			if (activeTutorial) {
				setProgress((prev) => markTutorialSeen(prev, activeTutorial));
				setActiveTutorial(null);
				return true;
			}
			if (victory) {
				stopBeam();
				setVictory(null);
				setScreen("levels");
				return true;
			}
			if (screen === "playing") {
				if (selectedTrayItemId) {
					setSelectedTrayItemId(null);
					return true;
				}
				stopBeam();
				setScreen("levels");
				return true;
			}
			if (screen === "levels") {
				setScreen("title");
				return true;
			}
			return false;
		});
	}, [
		activeTutorial,
		screen,
		selectedTrayItemId,
		settingsOpen,
		stopBeam,
		victory
	]);
	const handleUpdateSettings = import_react.useCallback((next) => {
		const turningSoundOn = !settings.sound && next.sound;
		setSettings(next);
		saveSettings(next);
		soundEngine.setEnabled(next.sound);
		soundEngine.setVolume(next.volume);
		soundEngine.setButtonSounds(next.buttonSounds);
		soundEngine.setMusicEnabled(next.music);
		soundEngine.setMusicVolume(next.musicVolume);
		soundEngine.setHaptics(next.haptics);
		if (turningSoundOn) soundEngine.playPreview();
	}, [settings.sound]);
	const handleOpenTutorialForCurrent = import_react.useCallback(() => {
		if (level.tutorialId) setActiveTutorial(level.tutorialId);
		else if (level.id <= 10) setActiveTutorial(level.tray?.length ? "placement" : "mirrors");
		else if (level.id <= 20) setActiveTutorial("obstacles");
		else if (level.id <= 30) setActiveTutorial("absorber-charge");
		else if (level.id <= 42) setActiveTutorial("filters");
		else if (level.id <= 54) setActiveTutorial("portals");
		else if (level.id <= 66) setActiveTutorial("overcharge");
		else setActiveTutorial("combiner");
	}, [
		level.id,
		level.tray,
		level.tutorialId
	]);
	const nextLevelId = LEVELS.find((l) => l.id <= progress.unlockedLevel && !progress.levels[l.id])?.id ?? progress.unlockedLevel;
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
		screen === "title" && /* @__PURE__ */ import_jsx_runtime.jsx(TitleScreen, {
			nextLevelId,
			completedLevels: countCompletedLevels(progress),
			totalStars: countTotalStars(progress),
			onPlay: handleStartFromTitle,
			onOpenLevels: () => setScreen("levels"),
			onOpenSettings: () => setSettingsOpen(true)
		}),
		screen === "levels" && /* @__PURE__ */ import_jsx_runtime.jsx(LevelSelect, {
			progress,
			onSelectLevel: (id) => loadLevel(id, true),
			onBack: () => setScreen("title")
		}),
		screen === "playing" && /* @__PURE__ */ import_jsx_runtime.jsx(GameHud, {
			level,
			mirrors,
			filters,
			placed,
			selectedTrayItemId,
			moves,
			canUndo: history.length > 0,
			simulation,
			simTime,
			isFiring,
			soundEnabled: settings.sound,
			musicEnabled: settings.music,
			nearMiss,
			hintTarget,
			hintSuggested: missesOnLevel >= 2 && !hintTarget,
			victoryBurst,
			liveEditTick,
			onToggleMirror: handleToggleMirror,
			onCycleFilter: handleCycleFilter,
			onSelectTrayItem: setSelectedTrayItemId,
			onPlaceItem: handlePlaceItem,
			onMovePlacedItem: handleMovePlacedItem,
			onReturnPlacedItem: handleReturnPlacedItem,
			onReturnItemById: handleReturnItemById,
			onReturnAllPlaced: handleReturnAllPlaced,
			onPlayStop: handleFireLaser,
			onUndo: handleUndo,
			onReset: handleReset,
			onOpenLevels: () => {
				stopBeam();
				setScreen("levels");
			},
			onOpenTutorial: handleOpenTutorialForCurrent,
			onRequestHint: handleRequestHint,
			onToggleSound: () => handleUpdateSettings({
				...settings,
				sound: !settings.sound
			}),
			onToggleMusic: () => handleUpdateSettings({
				...settings,
				music: !settings.music
			})
		}),
		activeTutorial && /* @__PURE__ */ import_jsx_runtime.jsx(TutorialModal, {
			tutorial: TUTORIALS[activeTutorial],
			onDismiss: () => {
				setProgress((prev) => markTutorialSeen(prev, activeTutorial));
				setActiveTutorial(null);
			}
		}),
		victory && /* @__PURE__ */ import_jsx_runtime.jsx(VictoryModal, {
			levelId: victory.levelId,
			stars: victory.stars,
			moves: victory.moves,
			parMoves: victory.parMoves,
			streak: victory.streak,
			isNewBest: victory.isNewBest,
			nextChapterTitle: victory.nextChapterTitle,
			onNext: () => loadLevel(victory.levelId + 1, true),
			onReplay: () => loadLevel(victory.levelId, false),
			onLevels: () => {
				stopBeam();
				setVictory(null);
				setScreen("levels");
			}
		}),
		settingsOpen && /* @__PURE__ */ import_jsx_runtime.jsx(SettingsModal, {
			settings,
			onUpdateSettings: handleUpdateSettings,
			onTestSound: () => soundEngine.playPreview(),
			onResetTutorials: () => setProgress((prev) => clearTutorialsSeen(prev)),
			onResetProgress: () => {
				const fresh = resetAllProgress();
				setProgress(fresh);
				setSessionStreak(0);
				setCurrentLevelId(1);
			},
			onClose: () => setSettingsOpen(false)
		}),
		showSplash && /* @__PURE__ */ import_jsx_runtime.jsx(LaunchSplash, {
			skip: !showSplash,
			onDone: () => setShowSplash(false)
		})
	] });
}
// src/main.tsx
import_client.createRoot(document.getElementById("root")).render(/* @__PURE__ */ import_jsx_runtime.jsx(App, {}));
export { NotificationType as n, WebPlugin as r, ImpactStyle as t };
